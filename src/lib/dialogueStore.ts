"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Level } from "@/data/levels";

const KEY = "dialogue-pool-v1";

type Stored = {
  /** How many generated scenes have been opened per level. */
  seen: Partial<Record<Level, number>>;
};

const listeners = new Set<() => void>();
let memory = "";

function raw() {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function read(): Stored {
  try {
    const p = JSON.parse(raw() || "{}") as Partial<Stored>;
    return { seen: p.seen && typeof p.seen === "object" ? p.seen : {} };
  } catch {
    return { seen: {} };
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export const dialogueActions = {
  /** Returns the number of a scene not opened before and remembers it. */
  next(level: Level) {
    const s = read();
    const index = s.seen[level] ?? 0;
    memory = JSON.stringify({ seen: { ...s.seen, [level]: index + 1 } });
    try {
      localStorage.setItem(KEY, memory);
    } catch {
      /* storage unavailable */
    }
    listeners.forEach((l) => l());
    return index;
  },
};

export function useDialogueState(): Stored {
  const snap = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(read()),
    () => "",
  );
  return useMemo(() => (snap ? (JSON.parse(snap) as Stored) : { seen: {} }), [snap]);
}
