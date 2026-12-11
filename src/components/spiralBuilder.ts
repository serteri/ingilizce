// Universal spiral engine: builds the steps of one node of any unit. The lesson plan comes
// from the database (GrammarUnit.spiralJson); the built-in plan is only the offline safety net.
// Sentences from the database (PRACTICE or MASTERY, never TEACH) become build and listen
// questions. If the database gave nothing, the node's built-in questions are used instead.

import type { A1Question, A1Unit, SpiralNode, VocabItem } from "@/data/a1GrammarUnits";
import type { DbSentence, DbSession, DbVocab } from "@/lib/curriculumClient";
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

/** Every sentence taught in this unit's plan. A question sentence must never be one of them. */
function taughtTexts(u: A1Unit, nodes: SpiralNode[]) {
  const out = new Set<string>();
  const add = (t: string) => out.add(key(t));
  u.concepts.forEach((c) => c.pool.forEach((e) => add(e.en)));
  u.vocab.forEach((w) => w.examples.forEach((e) => add(e.en)));
  nodes.forEach((n) => n.micro.forEach((m) => m.rule.examples.forEach((e) => add(e.en))));
  return out;
}

/** A question made from one database sentence: build (Turkish prompt) or listen. */
export function fromSentence(s: DbSentence, i: number, pool: DbSentence[], repeat = false): Step | null {
  const base = { type: "q" as const, sid: s.id, tag: s.focusTag, ...(repeat ? { repeat: true } : {}) };
  if (i % 2 === 0) {
    return {
      ...base,
      q: { kind: "build", prompt: "Build the sentence", tr: s.textTr, answer: s.textEn, why: "Say it again: " + s.textEn, whyTr: s.textTr },
    };
  }
  const wrong = shuffled(pool.filter((x) => x.id !== s.id), s.id)
    .slice(0, 3)
    .map((x) => x.textEn);
  if (wrong.length < 3) return null;
  const options = [...wrong];
  options.splice(s.id % 4, 0, s.textEn);
  return {
    ...base,
    q: { kind: "listen", prompt: "Listen and choose", say: s.textEn, options, answer: s.textEn, why: "It was: " + s.textEn, whyTr: s.textTr },
  };
}

function dbQuestions(u: A1Unit, nodes: SpiralNode[], node: SpiralNode, db: DbSession | null, seed: number): Step[] {
  const q = (x: A1Question): Step => ({ type: "q", q: x });
  const fallback = node.fallback.map(q);
  if (!db) return node.mastery ? shuffled(fallback, seed) : fallback;
  const taught = taughtTexts(u, nodes);
  const tags = node.db.tags;
  const reject = node.db.reject ? new RegExp(node.db.reject, "i") : null;
  const seenText = new Set<string>();
  // One sentence appears once per session; the API already puts unseen sentences first.
  const pool = db.sentences.filter((s) => {
    const k = key(s.textEn);
    if ((tags && !tags.includes(s.focusTag)) || (reject && reject.test(s.textEn)) || taught.has(k) || seenText.has(k)) return false;
    seenText.add(k);
    return true;
  });
  const picked = pool.slice(0, node.db.count);
  const steps = picked.map((s, i) => fromSentence(s, i, pool) ?? fromSentence(s, 0, pool)).filter((x): x is Step => !!x);
  if (steps.length >= node.db.count) return steps;
  return [...steps, ...fallback.slice(0, node.db.count - steps.length)];
}

/** A word card: the database row when it has examples, the built-in word otherwise. */
function wordItem(u: A1Unit, term: string, db: DbSession | null): { item: VocabItem; vid?: number } | null {
  const own = u.vocab.find((w) => w.word.toLowerCase() === term.toLowerCase());
  const row: DbVocab | undefined = db?.vocab.find((x) => x.term.toLowerCase() === term.toLowerCase());
  if (row && row.examples.length >= 2) {
    return {
      vid: row.id,
      item: {
        icon: own?.icon ?? "📘",
        word: row.term,
        kind: own?.kind ?? "word",
        tr: row.meaningTr ?? own?.tr ?? "",
        ipa: (row.ipa ?? own?.ipa ?? "").replace(/^\/|\/$/g, ""),
        examples: row.examples,
      },
    };
  }
  return own ? { item: own, vid: row?.id } : null;
}

/** Steps of node `index`. `nodes` is the plan (database copy, or the built-in one when offline). */
export function spiralSteps(u: A1Unit, nodes: SpiralNode[], index: number, db: DbSession | null, seed: number): Step[] {
  const node = nodes[index];
  const q = (x: A1Question, tag?: string): Step => ({ type: "q", q: x, tag });
  if (node.mastery) return dbQuestions(u, nodes, node, db, seed);

  const words = node.words
    .map((t) => wordItem(u, t, db))
    .filter((x): x is NonNullable<typeof x> => !!x)
    .map((w) => ({ type: "teach_word" as const, item: w.item, vid: w.vid }));
  const tagOf = (i: number) => node.micro[Math.min(i, node.micro.length - 1)]?.rule.focusTag;
  const steps: Step[] = [];
  node.micro.forEach((m, k) => {
    steps.push({ type: "teach_progressive", rule: m.rule }, ...m.check.map((c) => q(c, m.rule.focusTag)));
    if (k === 0) steps.push(...words);
  });
  steps.push(...node.review.map((c) => q(c, tagOf(0))));
  node.fix.forEach((m, i) => {
    steps.push(q({ kind: "spot", prompt: "Find the mistake and fix it", wrong: m.wrong, answer: m.right, why: m.why, whyTr: m.whyTr }, m.tag ?? tagOf(node.fix.length === node.micro.length ? i : 0)));
  });
  for (const p of node.pronounce) steps.push({ type: "pronounce", text: p.text, ipa: p.ipa });
  steps.push(...dbQuestions(u, nodes, node, db, seed));
  if (node.dialogue) steps.push({ type: "interleaved_dialogue", dialogue: node.dialogue });
  return steps;
}

/** 80% of the scored questions, rounded up. */
export const passMarkOf = (steps: Step[]) => Math.ceil(steps.filter((s) => s.type === "q").length * 0.8);
