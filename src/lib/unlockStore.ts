"use client";

import { useSyncExternalStore } from "react";

/**
 * TODO(production): this developer/test toggle must be hidden (or removed) before real
 * learners use the app. It only stores a flag; completion and mastery data are never touched.
 */
export const UNLOCK_KEY = "unlock-all-nodes-v1";

const listeners = new Set<() => void>();
let memory = false;

export function unlockAllOn() {
  try {
    return localStorage.getItem(UNLOCK_KEY) === "1";
  } catch {
    return memory;
  }
}

export function setUnlockAll(on: boolean) {
  memory = on;
  try {
    if (on) localStorage.setItem(UNLOCK_KEY, "1");
    else localStorage.removeItem(UNLOCK_KEY);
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

/** True while every level, unit and node is open for testing. */
export function useUnlockAll() {
  return useSyncExternalStore(subscribe, unlockAllOn, () => false);
}
