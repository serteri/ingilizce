"use client";

// Browser side of the curriculum database: one anonymous client id per device,
// a fetch with timeout, and a "seen" queue that retries quietly in the background.

const ID_KEY = "curriculum-client-id-v1";
const PENDING_KEY = "curriculum-seen-pending-v1";

import type { SpiralNode } from "@/data/a1Types";

export type DbSentence = { id: number; textEn: string; textTr: string; focusTag: string; seen: boolean };
export type DbVocab = {
  id: number;
  term: string;
  category: string;
  ipa: string | null;
  meaningTr: string | null;
  examples: { en: string; tr: string }[];
};
export type DbSession = { sentences: DbSentence[]; vocab: DbVocab[]; spiral: SpiralNode[] | null };

/** "offline": the database is not configured or unreachable; "error": try again may work. */
export class SessionError extends Error {
  constructor(
    message: string,
    readonly kind: "offline" | "error",
  ) {
    super(message);
  }
}

let memoryId = "";

export function clientId() {
  try {
    let id = localStorage.getItem(ID_KEY);
    if (!id) {
      id = `c${crypto.randomUUID().replace(/-/g, "")}`;
      localStorage.setItem(ID_KEY, id);
    }
    return id;
  } catch {
    if (!memoryId) memoryId = `m${Math.random().toString(36).slice(2, 14)}${Date.now().toString(36)}`;
    return memoryId;
  }
}

async function getJson(url: string, signal?: AbortSignal): Promise<Record<string, unknown>> {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), 8000);
  signal?.addEventListener("abort", () => timeout.abort());
  try {
    const res = await fetch(url, { signal: timeout.signal, cache: "no-store" });
    if (res.status === 503 || res.status === 404) throw new SessionError("Database is not available.", "offline");
    if (!res.ok) throw new SessionError(`Server answered ${res.status}.`, "error");
    return (await res.json()) as Record<string, unknown>;
  } catch (e) {
    if (e instanceof SessionError) throw e;
    throw new SessionError("The connection failed.", "error");
  } finally {
    clearTimeout(timer);
  }
}

const cleanSentences = (list: unknown): DbSentence[] =>
  ((list as DbSentence[] | undefined) ?? []).map((s) => ({ id: s.id, textEn: s.textEn, textTr: s.textTr, focusTag: s.focusTag, seen: s.seen }));

/**
 * Unseen sentences first, shuffled on the server (`role` is strict). Optional `tag` keeps one
 * focus tag, `exclude` skips ids already shown, `spiral` also returns the unit's lesson plan.
 */
export async function fetchSession(
  level: string,
  unit: number,
  role: "TEACH" | "PRACTICE" | "MASTERY",
  opts: { tag?: string; exclude?: number[]; sentences?: number; spiral?: boolean; signal?: AbortSignal } = {},
): Promise<DbSession> {
  const q = new URLSearchParams({ level, unit: String(unit), role, sentences: String(opts.sentences ?? 30), vocab: "30", clientId: clientId() });
  if (opts.tag) q.set("tag", opts.tag);
  if (opts.exclude?.length) q.set("exclude", opts.exclude.join(","));
  if (opts.spiral) q.set("spiral", "1");
  const data = await getJson(`/api/curriculum/session?${q}`, opts.signal);
  const unitData = data.unit as { spiral?: SpiralNode[] | null } | undefined;
  return {
    sentences: cleanSentences(data.sentences),
    vocab: ((data.vocab as DbVocab[] | undefined) ?? []).map((x) => ({
      id: x.id,
      term: x.term,
      category: x.category,
      ipa: x.ipa,
      meaningTr: x.meaningTr,
      examples: x.examples ?? [],
    })),
    spiral: Array.isArray(unitData?.spiral) ? unitData.spiral : null,
  };
}

/** Two (or more) fresh questions of one focus tag for the remedial loop. */
export async function fetchRemedial(level: string, unitSlug: string, focusTag: string, excludeIds: number[], count = 2, reject?: string) {
  const q = new URLSearchParams({ level, unitSlug, focusTag, clientId: clientId(), count: String(count) });
  if (excludeIds.length) q.set("excludeIds", excludeIds.join(","));
  if (reject) q.set("reject", reject);
  const data = await getJson(`/api/curriculum/remedial?${q}`);
  return cleanSentences(data.sentences);
}

/** Records one more mistake on a focus tag (fire and forget). */
export function reportWeak(unitSlug: string, focusTag: string) {
  void fetch("/api/curriculum/weak", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ clientId: clientId(), unitSlug, focusTag }),
  }).catch(() => {});
}

export type SeenItem = { type: "vocab" | "sentence"; id: number; mastered?: boolean };

function readPending(): SeenItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "[]") as SeenItem[];
    return Array.isArray(v) ? v.slice(-200) : [];
  } catch {
    return [];
  }
}
function writePending(list: SeenItem[]) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-200)));
  } catch {
    /* storage unavailable */
  }
}

let flushing = false;

/** Fire and forget: items that cannot be sent now wait in localStorage for the next call. */
export async function markSeen(items: SeenItem[]) {
  if (items.length) writePending([...readPending(), ...items]);
  if (flushing) return;
  flushing = true;
  try {
    const batch = readPending().slice(0, 100);
    if (!batch.length) return;
    const res = await fetch("/api/curriculum/seen", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ clientId: clientId(), items: batch }),
    });
    // 503 means no database: nothing to retry, drop the queue so it cannot grow forever.
    if (res.ok || res.status === 503 || res.status === 400) writePending(readPending().slice(batch.length));
  } catch {
    /* kept for the next attempt */
  } finally {
    flushing = false;
  }
}
