/**
 * Remembers which rotating examples and words a learner has already met, so the
 * next visit (or "Farklı Örnekler Getir") brings new ones. Lives in localStorage.
 */
const KEY = "a1-seen-v1";

function read(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, string[]>;
  } catch {
    return {};
  }
}

function write(all: Record<string, string[]>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable: rotation simply restarts */
  }
}

/**
 * Picks `n` ids that were not seen yet (in a shuffled order) and marks them seen.
 * When fewer than `n` are left, the history for this key starts over.
 */
export function takeUnseen(key: string, ids: string[], n: number, avoid: string[] = []): string[] {
  const all = read();
  let seen = (all[key] ?? []).filter((id) => ids.includes(id));
  let fresh = ids.filter((id) => !seen.includes(id) && !avoid.includes(id));
  if (fresh.length < n) {
    seen = [];
    fresh = ids.filter((id) => !avoid.includes(id));
  }
  // Fisher-Yates with a time-based seed keeps repeat visits from looking identical.
  const s0 = Date.now() % 100000;
  let s = s0 || 1;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = fresh.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
  }
  const picked = fresh.slice(0, n);
  all[key] = [...seen, ...picked];
  write(all);
  return picked;
}
