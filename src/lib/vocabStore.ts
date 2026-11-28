"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Level } from "@/data/levels";
import type { CardWord } from "@/data/wordExtras";

const KEY = "vocab-state-v1";
const DAILY = 5;

type Stored = {
  /** Cards opened automatically, one daily set at a time (all levels). */
  daily: number;
  /** Cards opened with the button, per level. */
  manual: Partial<Record<Level, number>>;
  /** Words generated after a level's own list ran out. */
  extra: Partial<Record<Level, CardWord[]>>;
  lastDate: string;
  paused: boolean;
  learned: string[];
};

export type VocabState = Stored;

const listeners = new Set<() => void>();

function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function daysBetween(from: string, to: string) {
  const a = new Date(`${from}T00:00:00`).getTime();
  const b = new Date(`${to}T00:00:00`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

function fresh(): Stored {
  return { daily: 0, manual: {}, extra: {}, lastDate: todayStr(), paused: false, learned: [] };
}

const EMPTY: Stored = {
  daily: 0,
  manual: {},
  extra: {},
  lastDate: "",
  paused: false,
  learned: [],
};

function readStored(): Stored {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      // Persist the start so daily unlocking works across visits.
      const f = fresh();
      localStorage.setItem(KEY, JSON.stringify(f));
      return f;
    }
    const p = JSON.parse(raw) as Partial<Stored> & { unlocked?: number };
    return {
      // Older versions stored one total count that included the first set.
      daily:
        typeof p.daily === "number"
          ? p.daily
          : typeof p.unlocked === "number"
            ? Math.max(0, p.unlocked - DAILY)
            : 0,
      manual: p.manual && typeof p.manual === "object" ? p.manual : {},
      extra: p.extra && typeof p.extra === "object" ? p.extra : {},
      lastDate: typeof p.lastDate === "string" ? p.lastDate : todayStr(),
      paused: p.paused === true,
      learned: Array.isArray(p.learned) ? p.learned.map(String) : [],
    };
  } catch {
    return fresh();
  }
}

/** Stored state with the daily +5 automation applied (unless paused). */
function effective(): Stored {
  const s = readStored();
  if (s.paused) return s;
  const today = todayStr();
  const days = daysBetween(s.lastDate, today);
  return days > 0 ? { ...s, daily: s.daily + DAILY * days, lastDate: today } : s;
}

// Used when storage cannot be written, so the buttons still work.
let memory: string | null = null;

function save(next: Stored) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    memory = null;
  } catch {
    memory = JSON.stringify(next);
  }
  listeners.forEach((l) => l());
}

const current = (): Stored => (memory ? (JSON.parse(memory) as Stored) : effective());

/** Number of cards a level should show, before limiting it to the pool. */
export function openCount(s: Stored, level: Level) {
  return DAILY + s.daily + (s.manual[level] ?? 0);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

// The snapshot is a string so useSyncExternalStore sees stable values.
const getSnapshot = () => JSON.stringify(current());
const getServerSnapshot = () => "";

export const vocabActions = {
  toggleLearned(word: string) {
    const s = current();
    const learned = s.learned.includes(word)
      ? s.learned.filter((w) => w !== word)
      : [...s.learned, word];
    save({ ...s, learned });
  },
  setPaused(paused: boolean) {
    // Resuming starts counting days from today (no catch-up for paused days).
    save({ ...current(), paused, lastDate: todayStr() });
  },
  /**
   * Opens one more set after the `visible` cards now on screen, adding any
   * newly generated words in the same write.
   */
  unlockMore(level: Level, visible: number, added: CardWord[] = []) {
    const s = current();
    const extra = [...(s.extra[level] ?? []), ...added];
    // Surplus daily credit must not swallow the click.
    const manual = visible + DAILY - DAILY - s.daily;
    save({
      ...s,
      extra: { ...s.extra, [level]: extra },
      manual: { ...s.manual, [level]: manual },
    });
  },
};

export const DAILY_WORDS = DAILY;

export function useVocabState(): VocabState & { ready: boolean } {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => {
    // No clock access here: this runs while the page is prerendered.
    if (!snap) return { ...EMPTY, ready: false };
    return { ...(JSON.parse(snap) as Stored), ready: true };
  }, [snap]);
}
