/** Example sentences built around vocabulary cards. */
import type { Word } from "./lessons";

export type CardWord = Word & {
  kind?: "n" | "v" | "a";
  frame?: string;
  /** Ready sentences, for generated words. */
  examples?: string[];
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function patterns(w: CardWord): string[] {
  const f = w.frame ?? "";
  if (w.kind === "n") {
    return [
      `We talked about ${f} yesterday.`,
      `Can you tell me about ${f}?`,
      `I have been thinking about ${f}.`,
      `She asked me a question about ${f}.`,
      `Let us talk about ${f} again later.`,
    ];
  }
  if (w.kind === "v") {
    return [
      `I want to ${f}.`,
      `We need to ${f} today.`,
      `She decided to ${f}.`,
      `Is it possible to ${f}?`,
      `I am going to ${f} soon.`,
    ];
  }
  if (w.kind === "a") {
    return [
      `${cap(f)} is ${w.word}.`,
      `Is ${f} ${w.word}?`,
      `${cap(f)} seems ${w.word}.`,
      `I hope ${f} will be ${w.word}.`,
      `Do you think ${f} is ${w.word}?`,
    ];
  }
  // Words without grammar information get safe study sentences.
  return [
    `Today I am learning “${w.word}”.`,
    `How do you pronounce “${w.word}”?`,
    `Can you use “${w.word}” in a sentence?`,
    `I wrote “${w.word}” in my notebook.`,
    `Please say “${w.word}” one more time.`,
  ];
}

/** At least five distinct sentences, the hand-written one first. */
export function sentencesFor(w: CardWord): string[] {
  const own = [...(w.examples ?? []), w.example].filter(Boolean);
  return [...new Set([...own, ...patterns(w)])].slice(0, Math.max(5, own.length));
}
