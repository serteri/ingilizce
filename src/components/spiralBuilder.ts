// Builds the steps of a spiral node. Sentences from the database (PRACTICE or MASTERY
// only; TEACH sentences are never requested) become build and listen questions. If the
// database gave nothing, the node's built-in questions are used instead.

import type { A1Question, A1Unit, SpiralNode } from "@/data/a1GrammarUnits";
import type { DbSentence, DbSession } from "@/lib/curriculumClient";
import type { Step } from "./LessonRunner";

function shuffled<T>(list: T[], seed: number) {
  let s = seed || 1;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  return list
    .map((x) => ({ x, k: rnd() }))
    .sort((a, b) => a.k - b.k)
    .map((v) => v.x);
}

const key = (t: string) => t.toLowerCase().replace(/[^a-z' ]/g, "").trim();

/** Every sentence that is taught in this unit. A question sentence must never be one of them. */
function taughtTexts(u: A1Unit) {
  const out = new Set<string>();
  const add = (t: string) => out.add(key(t));
  u.concepts.forEach((c) => c.pool.forEach((e) => add(e.en)));
  u.vocab.forEach((w) => w.examples.forEach((e) => add(e.en)));
  u.spiral?.forEach((n) => n.micro.forEach((m) => m.rule.examples.forEach((e) => add(e.en))));
  return out;
}

function fromSentence(s: DbSentence, i: number, pool: DbSentence[]): Step | null {
  if (i % 2 === 0) {
    return {
      type: "q",
      sid: s.id,
      q: {
        kind: "build",
        prompt: "Build the sentence",
        tr: s.textTr,
        answer: s.textEn,
        why: "Say it again: " + s.textEn,
        whyTr: s.textTr,
      },
    };
  }
  const wrong = shuffled(
    pool.filter((x) => x.id !== s.id),
    s.id,
  )
    .slice(0, 3)
    .map((x) => x.textEn);
  if (wrong.length < 3) return null;
  const options = [...wrong];
  options.splice(s.id % 4, 0, s.textEn);
  return {
    type: "q",
    sid: s.id,
    q: {
      kind: "listen",
      prompt: "Listen and choose",
      say: s.textEn,
      options,
      answer: s.textEn,
      why: "It was: " + s.textEn,
      whyTr: s.textTr,
    },
  };
}

function dbQuestions(u: A1Unit, node: SpiralNode, db: DbSession | null, seed: number): Step[] {
  const q = (x: A1Question): Step => ({ type: "q", q: x });
  const fallback = node.fallback.map(q);
  if (!db) return node.mastery ? shuffled(fallback, seed) : fallback;
  const taught = taughtTexts(u);
  const tags = node.db.tags;
  const pool = db.sentences.filter((s) => (!tags || tags.includes(s.focusTag)) && !taught.has(key(s.textEn)));
  // The API already puts unseen sentences first; keep that order for fresh material.
  const picked = pool.slice(0, node.db.count);
  const steps = picked.map((s, i) => fromSentence(s, i, pool) ?? fromSentence(s, 0, pool)).filter((x): x is Step => !!x);
  if (steps.length >= node.db.count) return steps;
  // Not enough database material: top up with the built-in questions.
  return [...steps, ...fallback.slice(0, node.db.count - steps.length)];
}

/** Steps of node `index` of a spiral unit. `db` is null when the database is unavailable. */
export function spiralSteps(u: A1Unit, index: number, db: DbSession | null, seed: number): Step[] {
  const node = u.spiral![index];
  const q = (x: A1Question): Step => ({ type: "q", q: x });
  if (node.mastery) return dbQuestions(u, node, db, seed);

  const vid = (word: string) => db?.vocab.find((x) => x.term.toLowerCase() === word.toLowerCase())?.id;
  const words = node.words.map((i) => ({ type: "teach_word" as const, item: u.vocab[i], vid: vid(u.vocab[i].word) }));
  const steps: Step[] = [];
  node.micro.forEach((m, k) => {
    steps.push({ type: "teach_progressive", rule: m.rule }, ...m.check.map(q));
    if (k === 0) steps.push(...words);
  });
  steps.push(...node.review.map(q));
  for (const m of node.fix) {
    steps.push(q({ kind: "spot", prompt: "Find the mistake and fix it", wrong: m.wrong, answer: m.right, why: m.why, whyTr: m.whyTr }));
  }
  for (const p of node.pronounce) steps.push({ type: "pronounce", text: p.text, ipa: p.ipa });
  steps.push(...dbQuestions(u, node, db, seed));
  if (node.dialogue) steps.push({ type: "interleaved_dialogue", dialogue: node.dialogue });
  return steps;
}

/** 80% of the scored questions, rounded up. */
export const passMarkOf = (steps: Step[]) => Math.ceil(steps.filter((s) => s.type === "q").length * 0.8);
