import { LEVELS, type Level } from "@/data/levels";

export const ROLES = ["TEACH", "PRACTICE", "MASTERY"] as const;
export type Role = (typeof ROLES)[number];
export const isRole = (v: unknown): v is Role => typeof v === "string" && (ROLES as readonly string[]).includes(v);
export const isLevelParam = (v: unknown): v is Level => typeof v === "string" && (LEVELS as readonly string[]).includes(v);

/** Anonymous device id: letters, digits, "-" and "_" only. */
export const validClientId = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(v);

export function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type Seen = { seenCount: number; lastSeenAt: Date };

/**
 * Never-seen items first (shuffled), then the least often and longest ago seen.
 * `wrapped` tells the caller that every item had been seen already.
 */
export function freshFirst<T extends { id: number }>(items: T[], seen: Map<number, Seen>) {
  const fresh = shuffle(items.filter((i) => !(seen.get(i.id)?.seenCount ?? 0)));
  const old = items
    .filter((i) => (seen.get(i.id)?.seenCount ?? 0) > 0)
    .sort((a, b) => {
      const x = seen.get(a.id)!;
      const y = seen.get(b.id)!;
      return x.seenCount - y.seenCount || x.lastSeenAt.getTime() - y.lastSeenAt.getTime();
    });
  return { ordered: [...fresh, ...old], freshCount: fresh.length };
}
