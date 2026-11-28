"use client";

import type { Level } from "@/data/levels";
import type { CardWord } from "@/data/wordExtras";

const difficulty = (level: Level): CardWord["difficulty"] =>
  level < "B1" ? "easy" : level === "B1" ? "medium" : "hard";

/**
 * New cards once a level's list is used up: AI first (full cards), otherwise
 * headwords from the local guide lists (no Turkish meaning or IPA).
 */
export async function moreWords(
  level: Level,
  known: string[],
  need: number,
): Promise<{ added: CardWord[]; note: string }> {
  const have = new Set(known.map((w) => w.toLowerCase()));
  const take = (list: CardWord[]) =>
    list.filter((w) => {
      const k = w.word.toLowerCase();
      if (have.has(k)) return false;
      have.add(k);
      return true;
    });
  const added: CardWord[] = [];

  try {
    const r = await fetch("/api/generate-practice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "words", level, avoid: known }),
    });
    const d = await r.json();
    if (Array.isArray(d.words)) {
      added.push(
        ...take(
          (d.words as { word: string; ipa: string; tr: string; examples: string[] }[]).map(
            (w) => ({ ...w, example: w.examples[0], difficulty: difficulty(level) }),
          ),
        ),
      );
    }
  } catch {
    /* use the guide lists */
  }
  if (added.length >= need) {
    return { added, note: "Hazır liste bitti; yeni kelimeler yapay zekâ ile üretildi." };
  }

  try {
    const r = await fetch(`/api/curriculum?level=${level}`);
    const d = await r.json();
    const guide = ((d.words ?? []) as { word: string }[])
      .filter((w) => w.word.length > 3)
      .map((w) => ({
        word: w.word,
        ipa: "",
        tr: "Türkçe anlamı kaynak listede yok",
        example: "",
        difficulty: difficulty(level),
      }));
    added.push(...take(guide).slice(0, need - added.length));
  } catch {
    /* nothing more to offer */
  }

  return {
    added,
    note:
      added.length >= need
        ? "Hazır liste bitti; yeni kelimeler guide/words listesinden açıldı."
        : "Yeni kelime üretilemedi (yapay zekâ ve kaynak liste kullanılamıyor).",
  };
}
