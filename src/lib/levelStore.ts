"use client";

import { useSyncExternalStore } from "react";
import { isLevel, type Level } from "@/data/levels";

const KEY = "level-v1";
const listeners = new Set<() => void>();
// Keeps the choice working when storage is unavailable.
let memory = "";

function read() {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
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

export function setLevel(level: Level) {
  memory = level;
  try {
    localStorage.setItem(KEY, level);
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}

/** `ready` is false until the browser value is known. */
export function useLevel(): { level: Level | null; ready: boolean } {
  const snap = useSyncExternalStore(subscribe, read, () => null);
  return { level: isLevel(snap) ? snap : null, ready: snap !== null };
}
