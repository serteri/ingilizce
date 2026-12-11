"use client";

import { useState } from "react";
import { A1_UNITS, nodeCountOf, type A1Unit, type SpiralNode } from "@/data/a1GrammarUnits";
import type { Level } from "@/data/levels";
import { useUnlockAll } from "@/lib/unlockStore";
import { fetchSession, SessionError, type DbSession } from "@/lib/curriculumClient";
import { pathActions, unitDone, unitUnlocked, usePathState } from "@/lib/pathStore";
import CoachMascot from "./CoachMascot";
import { passMarkOf, spiralSteps } from "./spiralBuilder";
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
const OFFSETS = [0, 3.5, 0, 3.5, 0];

const nodeName = (u: A1Unit, node: number) => u.spiral?.[node].name ?? NODE_NAMES[node];
const nodeIcon = (u: A1Unit, node: number) => u.spiral?.[node].icon ?? NODE_ICONS[node];
const isMastery = (u: A1Unit, node: number) => node === nodeCountOf(u) - 1;

/** Duolingo-style A1 grammar path: 8 locked units, 3 lesson nodes each. */
export default function LearningPathSection({ level }: { level: Level }) {
  const path = usePathState();
  // Test toggle: opens every unit and node without touching saved progress.
  const unlockAll = useUnlockAll();
  const [active, setActive] = useState<{
    unit: number;
    node: number;
    steps: Step[];
    plan?: SpiralNode[];
    offline?: boolean;
  } | null>(null);
  // Spiral units load their sentences from the database first: never a blank screen.
  const [loading, setLoading] = useState<{ unit: number; node: number; error?: string } | null>(null);

  function begin(unit: number, node: number, db: DbSession | null) {
    const u = A1_UNITS[unit];
    // The plan comes from the database; the built-in copy is only the offline safety net.
    const plan = db?.spiral ?? u.spiral;
    const steps = u.spiral && plan
      ? spiralSteps(u, plan, node, db, newSeed())
      : node === 0
        ? discoverSteps(u)
        : node === 1
          ? practiceSteps(u)
          : masterySteps(u, newSeed());
    setLoading(null);
    setActive({ unit, node, steps, plan: u.spiral ? (db?.spiral ?? u.spiral) : undefined, offline: !!u.spiral && !db });
  }

  async function start(unit: number, node: number) {
    const u = A1_UNITS[unit];
    if (!u.spiral) return begin(unit, node, null);
    setLoading({ unit, node });
    try {
      const role = u.spiral[node].mastery ? "MASTERY" : "PRACTICE";
      begin(unit, node, await fetchSession("A1", u.no, role, { spiral: true }));
    } catch (e) {
      // No database configured: use the built-in lessons without bothering the learner.
      if (e instanceof SessionError && e.kind === "offline") return begin(unit, node, null);
      setLoading({ unit, node, error: e instanceof Error ? e.message : "The connection failed." });
    }
  }

  if (loading) {
    const u = A1_UNITS[loading.unit];
    return (
      <section className="mx-auto max-w-xl space-y-4 rounded-3xl border-2 border-slate-200 bg-white p-6 text-center shadow-lg">
        <CoachMascot state={loading.error ? "oops" : "teaching"} size={110} />
        <h2 className="text-lg font-extrabold text-slate-800">
          Unit {u.no} · {nodeName(u, loading.node)}
        </h2>
        {loading.error ? (
          <>
            <p role="alert" className="text-sm text-slate-600">
              Dersi şu an getiremedik ({loading.error}). Tekrar deneyebilir ya da hazır derslerle devam edebilirsin.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button onClick={() => start(loading.unit, loading.node)} className="rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-4 py-2 text-sm font-extrabold text-white">
                Tekrar dene
              </button>
              <button onClick={() => begin(loading.unit, loading.node, null)} className="rounded-2xl border-b-4 border-sky-700 bg-sky-500 px-4 py-2 text-sm font-extrabold text-white">
                Hazır derslerle devam et
              </button>
              <button onClick={() => setLoading(null)} className="rounded-2xl border-b-4 border-slate-300 bg-slate-100 px-4 py-2 text-sm font-extrabold text-slate-600">
                Geri
              </button>
            </div>
          </>
        ) : (
          <p role="status" className="animate-pulse text-sm font-semibold text-slate-500">
            Ders hazırlanıyor…
          </p>
        )}
      </section>
    );
  }

  if (active) {
    const unit = A1_UNITS[active.unit];
    const { node } = active;
    const mastery = isMastery(unit, node);
    return (
      <LessonRunner
        key={`${unit.id}-${node}`}
        title={`Unit ${unit.no} · ${nodeName(unit, node)}${active.offline ? " · hazır dersler" : ""}`}
        steps={active.steps}
        mastery={mastery}
        passMark={unit.spiral ? passMarkOf(active.steps) : undefined}
        retry={!!unit.spiral}
        unit={
          active.plan
            ? {
                slug: unit.id,
                level: "A1",
                order: unit.no,
                // This node's own rules come first, so the re-teach card matches what was just taught.
                rules: [...(active.plan[node]?.micro ?? []), ...active.plan.flatMap((n) => n.micro)].map((m) => m.rule),
                reject: active.plan[node]?.db.reject,
              }
            : undefined
        }
        onComplete={(r: LessonResult) => {
          if (mastery) {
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
          const open = path.ready && (unlockAll || unitUnlocked(path, i));
          const done = path.done[u.id] ?? 0;
          const complete = done >= nodeCountOf(u);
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
                {Array.from({ length: nodeCountOf(u) }, (_, node) => {
                  const name = nodeName(u, node);
                  const nodeOpen = open && (unlockAll || done >= node);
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
                        {nodeDone ? "✓" : nodeOpen ? nodeIcon(u, node) : "🔒"}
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
