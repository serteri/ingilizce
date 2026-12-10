"use client";

// Browser side of the curriculum database: one anonymous client id per device,
// a fetch with timeout, and a "seen" queue that retries quietly in the background.

const ID_KEY = "curriculum-client-id-v1";
const PENDING_KEY = "curriculum-seen-pending-v1";

export type DbSentence = { id: number; textEn: string; textTr: string; focusTag: string; seen: boolean };
export type DbVocab = { id: number; term: string };
export type DbSession = { sentences: DbSentence[]; vocab: DbVocab[] };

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

/** Unseen sentences first (the API orders them); `role` is strict. */
export async function fetchSession(
  level: string,
  unit: number,
  role: "TEACH" | "PRACTICE" | "MASTERY",
  signal?: AbortSignal,
): Promise<DbSession> {
  const url = `/api/curriculum/session?level=${level}&unit=${unit}&role=${role}&sentences=30&vocab=30&clientId=${clientId()}`;
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), 8000);
  signal?.addEventListener("abort", () => timeout.abort());
  try {
    const res = await fetch(url, { signal: timeout.signal, cache: "no-store" });
    if (res.status === 503 || res.status === 404) throw new SessionError("Database is not available.", "offline");
    if (!res.ok) throw new SessionError(`Server answered ${res.status}.`, "error");
    const data = (await res.json()) as { sentences?: DbSentence[]; vocab?: { id: number; term: string }[] };
    return {
      sentences: (data.sentences ?? []).map((s) => ({ id: s.id, textEn: s.textEn, textTr: s.textTr, focusTag: s.focusTag, seen: s.seen })),
      vocab: (data.vocab ?? []).map((x) => ({ id: x.id, term: x.term })),
    };
  } catch (e) {
    if (e instanceof SessionError) throw e;
    throw new SessionError("The connection failed.", "error");
  } finally {
    clearTimeout(timer);
  }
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
