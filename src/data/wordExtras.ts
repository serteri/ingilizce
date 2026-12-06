/** Vocabulary cards and their hand-written example sentences. */
import { A1_WORD_EXAMPLES } from "./a1WordExamples";
import type { Word } from "./lessons";

export type CardWord = Word & {
  kind?: "n" | "v" | "a";
  frame?: string;
  /** Ready sentences, for generated words. */
  examples?: string[];
};

/** Only real sentences written by hand: the card's own ones, plus the A1 sets. */
export function sentencesFor(w: CardWord): string[] {
  const own = [...(A1_WORD_EXAMPLES[w.word] ?? []), ...(w.examples ?? []), w.example];
  return [...new Set(own.filter(Boolean))];
}
