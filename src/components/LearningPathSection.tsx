"use client";

import { useState } from "react";
import { A1_UNITS } from "@/data/a1GrammarUnits";
import type { Level } from "@/data/levels";
import { NODES_PER_UNIT, pathActions, unitDone, unitUnlocked, usePathState } from "@/lib/pathStore";
import LessonRunner, {
  discoverSteps,
  masterySteps,
  practiceSteps,
  type LessonResult,
} from "./LessonRunner";

const NODE_NAMES = ["Keşfet", "Bol Örnek & Cümle Kur", "Ustalık Kontrolü"];

/** Duolingo-style A1 grammar path: 8 locked units, 3 lesson nodes each. */
export default function LearningPathSection({ level }: { level: Level }) {
  const path = usePathState();
  const [active, setActive] = useState<{ unit: number; node: number } | null>(null);

  if (active) {
    const unit = A1_UNITS[active.unit];
    const { node } = active;
    const steps = node === 0 ? discoverSteps(unit) : node === 1 ? practiceSteps(unit) : masterySteps(unit);
    return (
      <LessonRunner
        key={`${unit.id}-${node}`}
        title={`Ünite ${unit.no} · ${NODE_NAMES[node]}`}
        steps={steps}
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
    <section className="mx-auto max-w-2xl space-y-4">
      <div>
        <h2 className="text-xl font-semibold">A1 Gramer Öğrenme Yolu</h2>
        <p className="text-sm text-slate-600">
          8 ünite sırayla açılır. Her ünitede 3 kısa ders var; Ustalık Kontrolü’nde 6 sorudan en az 5’i
          doğru olmadan sonraki ünite açılmaz. {path.ready ? finished : 0}/{A1_UNITS.length} ünite tamam.
        </p>
        {level !== "A1" && (
          <p className="mt-1 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
            Şu an seçili seviyen {level}. Bu adımda yalnızca A1 yolu hazır; diğer seviyeler sonraki
            adımlarda eklenecek.
          </p>
        )}
      </div>
      <ol className="space-y-3">
        {A1_UNITS.map((u, i) => {
          const open = path.ready && unitUnlocked(path, i);
          const done = path.done[u.id] ?? 0;
          return (
            <li
              key={u.id}
              className={`rounded-2xl border p-4 ${
                open ? "border-blue-200 bg-white shadow-sm" : "border-slate-200 bg-slate-100 opacity-70"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl ${
                    done >= NODES_PER_UNIT ? "bg-emerald-500 text-white" : open ? "bg-blue-600 text-white" : "bg-slate-300"
                  }`}
                >
                  {done >= NODES_PER_UNIT ? "✓" : open ? u.emoji : "🔒"}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500">Ünite {u.no}</p>
                  <p className="font-semibold">{u.titleTr}</p>
                  <p className="text-xs text-slate-500">{u.title}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {NODE_NAMES.map((name, node) => {
                  const nodeOpen = open && done >= node;
                  const nodeDone = done > node;
                  return (
                    <button
                      key={name}
                      disabled={!nodeOpen}
                      onClick={() => setActive({ unit: i, node })}
                      className={`rounded-xl px-3 py-2 text-sm font-medium ${
                        nodeDone
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          : nodeOpen
                            ? "bg-blue-600 text-white hover:bg-blue-500"
                            : "cursor-not-allowed bg-slate-200 text-slate-500"
                      }`}
                    >
                      {nodeDone ? "✓" : nodeOpen ? "▶" : "🔒"} {node + 1}. {name}
                    </button>
                  );
                })}
              </div>
              {open && node2Hint(path.best[u.id])}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function node2Hint(best: number | undefined) {
  return best === undefined ? null : (
    <p className="mt-2 text-xs text-slate-500">En iyi ustalık skorun: {best}/6</p>
  );
}
