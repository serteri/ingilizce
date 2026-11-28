import type { Question } from "@/data/questions";

/** Ignores case, punctuation and common contractions. */
export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/^'/, "")
    .replace(/won't/g, "will not")
    .replace(/can't|cannot/g, "can not")
    .replace(/n't/g, " not")
    .replace(/'ll/g, " will")
    .replace(/'m/g, " am")
    .replace(/'re/g, " are")
    .replace(/[.,!?]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorrect(q: Question, given: string) {
  const g = normalize(given);
  if (!g) return false;
  return [q.answer, ...(q.alts ?? [])].some((a) => normalize(a) === g);
}
