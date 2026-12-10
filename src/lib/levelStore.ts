"use client";

import { useMemo, useSyncExternalStore } from "react";
import { isLevel, LEVELS, type Level } from "@/data/levels";
import { unlockAllOn } from "./unlockStore";

const KEY = "level-v1";
const PROGRESS = "level-progress-v1";
/** Waiting time after a failed promotion exam. */
export const EXAM_COOLDOWN_MS = 10 * 60 * 1000;

const listeners = new Set<() => void>();
// Keeps the choice working when storage is unavailable.
const memory = new Map<string, string>();

function get(key: string) {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? "";
  } catch {
    return memory.get(key) ?? "";
  }
}

function put(key: string, value: string) {
  memory.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

type Progress = { max: Level | null; failedAt: number };

function progress(): Progress {
  let p: Partial<Progress> = {};
  try {
    p = JSON.parse(get(PROGRESS) || "{}");
  } catch {
    /* start over */
  }
  const chosen = get(KEY);
  // Earlier versions stored only the chosen level; it counts as unlocked.
  const max = isLevel(p.max) ? p.max : isLevel(chosen) ? chosen : null;
  return { max, failedAt: typeof p.failedAt === "number" ? p.failedAt : 0 };
}

function emit() {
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

/**
 * Switches the active level. The very first choice sets the unlocked ceiling;
 * afterwards levels above it are refused.
 */
export function setLevel(level: Level) {
  const p = progress();
  if (!unlockAllOn() && p.max && LEVELS.indexOf(level) > LEVELS.indexOf(p.max)) return;
  put(PROGRESS, JSON.stringify({ ...p, max: p.max ?? level }));
  put(KEY, level);
  emit();
}

/**
 * TODO: temporary instant unlock. The real lock rule (exam / path progress)
 * will be wired back in later; until then every level opens at once.
 */
export function unlockAllLevels() {
  put(PROGRESS, JSON.stringify({ ...progress(), max: LEVELS[LEVELS.length - 1], failedAt: 0 }));
  emit();
}

export const examActions = {
  /** Opens exactly one level above the current ceiling and moves there. */
  pass() {
    const { max } = progress();
    const next = max && LEVELS[LEVELS.indexOf(max) + 1];
    if (!next) return;
    put(PROGRESS, JSON.stringify({ max: next, failedAt: 0 }));
    put(KEY, next);
    emit();
  },
  fail() {
    put(PROGRESS, JSON.stringify({ ...progress(), failedAt: Date.now() }));
    emit();
  },
};

const snapshot = () => JSON.stringify({ chosen: get(KEY), ...progress() });
const serverSnapshot = () => "";

/** `ready` is false until the browser value is known. */
export function useLevel() {
  const snap = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return useMemo(() => {
    if (!snap) return { level: null, max: null, failedAt: 0, ready: false };
    const s = JSON.parse(snap) as Progress & { chosen: string };
    const level = isLevel(s.chosen) ? s.chosen : null;
    return { level, max: s.max, failedAt: s.failedAt, ready: true };
  }, [snap]);
}
