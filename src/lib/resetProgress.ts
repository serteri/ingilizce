"use client";

/** Every key the app stores learning progress under. */
export const PROGRESS_KEYS = [
  "level-v1",
  "level-progress-v1",
  "game-state-v1",
  "grammar-state-v1",
  "vocab-state-v1",
  "sentence-pool-v1",
  "dialogue-pool-v1",
  "path-state-v1",
  // Also resets the test unlock toggle.
  "unlock-all-nodes-v1",
];

/**
 * Deletes all progress and reloads, which also clears in-memory state, stops
 * audio and ends a running voice session. Returns false if storage is blocked.
 */
export function resetProgress() {
  try {
    PROGRESS_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
