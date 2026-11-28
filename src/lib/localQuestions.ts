/** Builds new word-order questions from the topic's sentence bank. */
import type { Question } from "@/data/questions";
import { coreSentences, englishOf, localVariants, ROLES } from "@/data/sentences";

export function localQuestions(topicId: string, asked: Set<string>, count: number): Question[] {
  return [...coreSentences(topicId), ...localVariants(topicId)]
    .filter((x) => !asked.has(englishOf(x)))
    .slice(0, count)
    .map((x, i) => {
      const parts = ROLES.map((r) => x[r]).filter(Boolean);
      // A rotation plus reversal never leaves the original order.
      const mixed = [...parts.slice(1), parts[0]].reverse();
      return {
        id: `gen-${topicId}-${asked.size + i}`,
        prompt: `“${x.tr}” → Sıraya diz: ${mixed.join(" / ")}`,
        answer: englishOf(x),
        why: "Sıra: özne + fiil + nesne + tarz + yer + zaman.",
      };
    });
}
