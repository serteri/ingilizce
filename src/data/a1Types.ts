// A1 grammar path. English-first: Turkish only appears as tiny word labels and
// inside "TR?" hints that stay closed until the learner opens them.

export type Tone = "blue" | "rose" | "emerald" | "amber" | "violet" | "cyan";

export type Visual =
  | {
      kind: "slots";
      title: string;
      slots: { label: string; tone: Tone }[];
      /** Each row fills the slots in order. */
      rows: string[][];
      tip: string;
      tr: string;
    }
  | {
      kind: "table";
      title: string;
      head: [string, string];
      rows: { left: string; right: string; say: string; bar?: number }[];
      tip: string;
      tr: string;
    }
  | {
      kind: "transform";
      title: string;
      /** Each pair turns the first sentence into the second, block by block. */
      pairs: { from: string; to: string; note: string }[];
      tip: string;
      tr: string;
    }
  | {
      kind: "compare";
      title: string;
      leftTitle: string;
      rightTitle: string;
      left: string[];
      right: string[];
      /** "wrong": left is correct, right is wrong. "contrast": two equal ideas. */
      mode: "wrong" | "contrast";
      tip: string;
      tr: string;
    };

export type VocabItem = {
  icon: string;
  word: string;
  kind: "word" | "adjective" | "adverb" | "preposition" | "phrase";
  /** At most three Turkish words. */
  tr: string;
  /** Stressed syllable follows ˈ. */
  ipa: string;
  /** 2–3 natural sentences; the Turkish line stays behind "TR?". */
  examples: { en: string; tr: string }[];
};

export type A1Question =
  | { kind: "choice"; prompt: string; options: string[]; answer: string; why: string; whyTr: string }
  | { kind: "fill"; prompt: string; answer: string; alts?: string[]; why: string; whyTr: string }
  | {
      kind: "build";
      prompt: string;
      /** Turkish meaning, hidden behind "TR?". */
      tr: string;
      answer: string;
      extra?: string[];
      why: string;
      whyTr: string;
    }
  | {
      kind: "listen";
      prompt: string;
      say: string;
      options: string[];
      answer: string;
      why: string;
      whyTr: string;
    }
  | {
      /** dialogue_reply: pick the natural answer to the last line. */
      kind: "reply";
      prompt: string;
      context: ReplyLine[];
      options: string[];
      answer: string;
      why: string;
      whyTr: string;
    }
  | {
      /** spot_fix: the sentence has a mistake; rebuild it correctly. */
      kind: "spot";
      prompt: string;
      wrong: string;
      answer: string;
      why: string;
      whyTr: string;
    };

export type ReplyLine = { who: "A" | "B"; text: string };

export type A1Example = { en: string; tr: string };
export type A1Mistake = { wrong: string; right: string; why: string; whyTr: string; /** Focus tag for the remedial loop (spiral error-fix cards). */ tag?: string };

/**
 * One teachable idea. The lesson shows: a "How it works" rule card, an animated block
 * scene with natural-vs-mistake blocks, and a tour of example sentences.
 */
export type Concept = {
  visual: Visual;
  rule: { title: string; points: string[]; tr: string };
  /** Typical Turkish-speaker mistakes, each animated into the natural sentence. */
  mistakes: A1Mistake[];
  /**
   * 12+ adult A1 sentences. The first three are anchors (always shown, practice
   * questions may rely on them); the rest rotate between visits.
   */
  pool: A1Example[];
};

export type A1Unit = {
  id: string;
  no: number;
  emoji: string;
  title: string;
  subtitle: string;
  /** concepts[0] belongs to node 1, concepts[1] to node 2. */
  concepts: [Concept, Concept];
  /** Two natural mini-dialogues: choose the right reply. */
  replies: A1Question[];
  /**
   * 12 adult words. 0-2 are fixed for node 1, 3-5 fixed for node 2 (practice may use
   * them); 6-11 rotate in as extra words on every visit.
   */
  vocab: VocabItem[];
  /** 14 questions; see LessonRunner for the flow. */
  questions: A1Question[];
  /** Spiral teaching plan. When present it replaces the 3-node discover/build/mastery flow. */
  spiral?: SpiralNode[];
};

/** Nodes on the path for a unit; the last one is always the Mastery Check. */
export const nodeCountOf = (u: { spiral?: SpiralNode[] }) => u.spiral?.length ?? 3;

/** One micro-rule, taught in four click-by-click parts. */
export type MicroRule = {
  id: string;
  titleEn: string;
  /** Focus tag of the sentences that practise this rule (also used by the remedial loop). */
  focusTag: string;
  /** Part 1: logic from zero in plain English (several sentences). English is the default. */
  logicEn: string;
  /** Full Turkish translation of part 1, behind the 🌐 toggle. */
  logicTr: string;
  /** Part 1: the same idea in short English lines. */
  summaryEn: string[];
  /** Part 2: animated blocks landing one by one. */
  blocks: Visual;
  /** Part 3: 3-4 adult everyday examples, all audible. */
  examples: A1Example[];
  /** Part 4: the one mistake that belongs to this micro-rule. */
  mistake: A1Mistake;
};

export type DialogueLine = { who: "A" | "B"; text: string; tr: string };
/** The dialogue pauses before `before` and asks for that line; then it plays on. */
export type DialogueStop = { before: number; options: string[]; why: string };
export type MiniDialogue = { title: string; lines: DialogueLine[]; stops: DialogueStop[] };

export type SpiralNode = {
  name: string;
  icon: string;
  /** Last node only: no teaching, scored, retry queue. */
  mastery?: boolean;
  /** Micro-rules in order; each is followed by its own check questions. */
  micro: { rule: MicroRule; check: A1Question[] }[];
  /** Terms of the unit's words taught in this node (after the first micro-rule). */
  words: string[];
  /** Spiral review of earlier nodes plus mixed review. */
  review: A1Question[];
  /** Error-correction cases. */
  fix: A1Mistake[];
  pronounce: { text: string; ipa?: string }[];
  dialogue?: MiniDialogue;
  /** Which DB sentences feed this node: role is PRACTICE (learn) or MASTERY (mastery node). */
  /** `reject` is a regex (case-insensitive): sentences that match it are not used in this node. */
  db: { tags?: string[]; count: number; reject?: string };
  /** Built-in questions used when the database cannot be reached. */
  fallback: A1Question[];
};

export const mistakesOf = (u: A1Unit): A1Mistake[] => u.concepts.flatMap((c) => c.mistakes);

let n = 0;
const ch = (prompt: string, answer: string, wrong: string[], why: string, whyTr: string): A1Question => {
  const options = [...wrong];
  options.splice((n++ * 3 + 1) % 4, 0, answer);
  return { kind: "choice", prompt, options, answer, why, whyTr };
};
const fl = (prompt: string, answer: string, why: string, whyTr: string, alts?: string[]): A1Question => ({
  kind: "fill",
  prompt,
  answer,
  alts,
  why,
  whyTr,
});
const bd = (tr: string, answer: string, why: string, whyTr: string, extra?: string[]): A1Question => ({
  kind: "build",
  prompt: "Build the sentence",
  tr,
  answer,
  extra,
  why,
  whyTr,
});
/** Listen question: the first option is the spoken sentence; its slot rotates. */
const ls = (say: string, wrong: string[], why: string, whyTr: string): A1Question => {
  const options = [...wrong];
  options.splice((n++ * 3 + 2) % 4, 0, say);
  return { kind: "listen", prompt: "Listen and choose", say, options, answer: say, why, whyTr };
};
const rp = (context: string[], wrong: string[], answer: string, why: string, whyTr: string): A1Question => {
  const options = [...wrong];
  options.splice((n++ * 3 + 1) % 4, 0, answer);
  return {
    kind: "reply",
    prompt: "Choose the best reply",
    context: context.map((c) => ({ who: c.startsWith("A|") ? "A" : "B", text: c.slice(2) })),
    options,
    answer,
    why,
    whyTr,
  };
};
const tf = (title: string, pairs: [string, string, string][], tip: string, tr: string): Visual => ({
  kind: "transform",
  title,
  pairs: pairs.map(([from, to, note]) => ({ from, to, note })),
  tip,
  tr,
});
/** Adult everyday word: IPA, a short Turkish meaning (max 3 words) and three natural sentences. */
const v = (
  icon: string,
  word: string,
  kind: VocabItem["kind"],
  tr: string,
  ipa: string,
  examples: [string, string][],
): VocabItem => ({ icon, word, kind, tr, ipa, examples: examples.map(([en, t]) => ({ en, tr: t })) });

const sl = (title: string, slots: [string, Tone][], rows: string[][], tip: string, tr: string): Visual => ({
  kind: "slots",
  title,
  slots: slots.map(([label, tone]) => ({ label, tone })),
  rows,
  tip,
  tr,
});
const tb = (
  title: string,
  head: [string, string],
  rows: [string, string, string, number?][],
  tip: string,
  tr: string,
): Visual => ({
  kind: "table",
  title,
  head,
  rows: rows.map(([left, right, say, bar]) => ({ left, right, say, bar })),
  tip,
  tr,
});
const mk = (wrong: string, right: string, why: string, whyTr: string): A1Mistake => ({ wrong, right, why, whyTr });
const concept = (
  visual: Visual,
  title: string,
  points: string[],
  tr: string,
  mistakes: A1Mistake[],
  pool: [string, string][],
): Concept => ({ visual, rule: { title, points, tr }, mistakes, pool: pool.map(([en, t]) => ({ en, tr: t })) });

export { ch, fl, bd, ls, rp, tf, v, sl, tb, mk, concept };
