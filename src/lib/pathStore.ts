"use client";

import { useMemo, useSyncExternalStore } from "react";
import { A1_UNITS, nodeCountOf } from "@/data/a1GrammarUnits";

export const PATH_KEY = "path-state-v1";

type Stored = {
  /** Finished lesson nodes per unit id (0-3). Node i opens when done ≥ i. */
  done: Record<string, number>;
  /** Best mastery score per unit id. */
  best: Record<string, number>;
};

const EMPTY: Stored = { done: {}, best: {} };
const listeners = new Set<() => void>();
// Keeps progress working when storage is unavailable.
let memory = "";

function raw() {
  try {
    return localStorage.getItem(PATH_KEY) ?? memory;
  } catch {
    return memory;
  }
}

function numbers(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (v && typeof v === "object" && !Array.isArray(v)) {
    for (const [k, x] of Object.entries(v)) if (typeof x === "number" && x >= 0) out[k] = x;
  }
  return out;
}

function read(): Stored {
  try {
    const p = JSON.parse(raw() || "{}") as Partial<Stored>;
    return { done: numbers(p.done), best: numbers(p.best) };
  } catch {
    return EMPTY;
  }
}

function save(next: Stored) {
  memory = JSON.stringify(next);
  try {
    localStorage.setItem(PATH_KEY, memory);
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export const pathActions = {
  /** Marks node `index` (0-based) of a unit as finished; nodes only open in order. */
  completeNode(unitId: string, index: number, score?: number) {
    const s = read();
    const done = s.done[unitId] ?? 0;
    if (index > done) return;
    save({
      done: { ...s.done, [unitId]: Math.max(done, index + 1) },
      best: score === undefined ? s.best : { ...s.best, [unitId]: Math.max(s.best[unitId] ?? 0, score) },
    });
  },
  /** Remembers a failed mastery attempt's score without finishing the unit. */
  recordScore(unitId: string, score: number) {
    const s = read();
    save({ ...s, best: { ...s.best, [unitId]: Math.max(s.best[unitId] ?? 0, score) } });
  },
};

export type PathState = Stored & { ready: boolean };

const getSnapshot = () => JSON.stringify(read());
const getServerSnapshot = () => "";

export function usePathState(): PathState {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => {
    if (!snap) return { ...EMPTY, ready: false };
    return { ...(JSON.parse(snap) as Stored), ready: true };
  }, [snap]);
}

export const unitDone = (s: Stored, id: string) => {
  const u = A1_UNITS.find((x) => x.id === id);
  return (s.done[id] ?? 0) >= (u ? nodeCountOf(u) : 3);
};

/** Unit 1 is open; every other unit opens when the one before it is finished. */
export function unitUnlocked(s: Stored, index: number) {
  return index === 0 || unitDone(s, A1_UNITS[index - 1].id);
}
