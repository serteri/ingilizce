/**
 * Teach-first audit: every word a learner is asked about must already appear in
 * what the path taught (this unit and earlier units) or be a basic function word.
 * Run: npx tsx scripts/audit-a1.ts
 */
import { discoverSteps, masterySteps, practiceSteps, type Step } from "../src/components/LessonRunner";
import { A1_UNITS, mistakesOf, type A1Question, type A1Unit, type Visual } from "../src/data/a1GrammarUnits";

const BASIC = new Set(
  `a an the i you he she it we they me my your his her its our their this that these those am is are be not no yes
  do does don't doesn't isn't aren't can can't and or but to of in on at for with from by please what where who how when
  there here how's what's where's it's i'm you're he's she's we're they're that's let's thanks thank hello hi ok okay
  good nice very too also so now today then choose correct sentence best reply build which wrong listen means word question command negative polite request fill blank one two three four five six seven eight nine ten order tells adverb subject verb phrase say pick short form about able habit ask right find mistake fix aylin has have`.split(/\s+/),
);

const stem = (w: string) =>
  w.replace(/'s$/, "").replace(/(ing|ed|es|s)$/, "").replace(/(.)\1$/, "$1")
    .replace(/e$/, "");

const toks = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.,?!:;"“”…()]/g, " ")
    .replace(/’/g, "'")
    .split(/\s+/)
    .filter((w) => w && /[a-z]/.test(w));

function visualText(v: Visual): string[] {
  if (v.kind === "slots") return v.rows.flat();
  if (v.kind === "table") return v.rows.flatMap((r) => [r.left, r.right, r.say]);
  if (v.kind === "transform") return v.pairs.flatMap((p) => [p.from, p.to]);
  return [...v.left, ...v.right];
}

function questionText(q: A1Question): string[] {
  // Wrong options and bank extras are distractors, so only the asked content counts.
  const t: string[] = [q.prompt, q.answer];
  if (q.kind === "listen") t.push(q.say);
  if (q.kind === "reply") t.push(...q.context.map((c) => c.text));
  if (q.kind === "spot") t.push(q.wrong);
  if (q.kind === "fill") t.push(q.prompt.replace(/_+/g, " "));
  return t;
}

const known = new Set<string>();
const learn = (t: string[]) => t.forEach((x) => toks(x).forEach((w) => known.add(stem(w))));
let bad = 0;
let teachN = 0;
let practiceN = 0;

function walk(label: string, steps: Step[]) {
  let t = 0;
  let p = 0;
  for (const st of steps) {
    if (st.type === "teach_concept") {
      t++;
      // Only the anchors are guaranteed; the rest of the pool rotates.
      learn([
        ...visualText(st.concept.visual),
        ...st.concept.pool.slice(0, 3).map((x) => x.en),
        ...st.concept.mistakes.flatMap((m) => [m.wrong, m.right]),
        ...st.concept.rule.points,
      ]);
    } else if (st.type === "teach_word") {
      t++;
      if (!st.swap) learn([st.item.word, ...st.item.examples.map((e) => e.en)]);
    } else if (st.type === "pronounce") {
      t++;
      learn([st.text, ...(st.more ?? []).map((m) => m.en)]);
    } else {
      p++;
      const miss = [...new Set(questionText(st.q).flatMap(toks))].filter((w) => !known.has(stem(w)) && !BASIC.has(w));
      if (miss.length) {
        bad++;
        console.log(`${label}: "${st.q.prompt}" -> ${miss.join(", ")}`);
      }
    }
  }
  teachN += t;
  practiceN += p;
  if (label.endsWith("n1") || label.endsWith("n2")) {
    if (t * 2 < t + p) {
      bad++;
      console.log(`${label}: teaching is under 50% (${t} teach / ${p} practice)`);
    }
  }
}

for (const u of A1_UNITS as A1Unit[]) {
  walk(`${u.id} n1`, discoverSteps(u));
  walk(`${u.id} n2`, practiceSteps(u));
  walk(`${u.id} mastery`, masterySteps(u, 1).concat(masterySteps(u, 2), masterySteps(u, 3)));
  // Content shape: 12 words, 2 concepts x 12+ sentences, IPA and 3 examples per word.
  const shape: string[] = [];
  if (u.vocab.length < 12) shape.push(`only ${u.vocab.length} words`);
  for (const w of u.vocab) if (!w.ipa || w.examples.length !== 3 || w.examples.some((e) => !e.tr)) shape.push(`word data: ${w.word}`);
  for (const c of u.concepts) if (c.pool.length < 12) shape.push(`pool ${c.pool.length} < 12`);
  if (mistakesOf(u).length < 3) shape.push("needs 3 mistakes");
  if (shape.length) {
    bad++;
    console.log(`${u.id}: ${shape.join("; ")}`);
  }
}
const banned = /\b(red|blue|cat|cats|dog|dogs|football|happily|puppy|apple|garden|children)\b|at home|eat lunch|read a book/i;
for (const u of A1_UNITS as A1Unit[]) {
  const all = JSON.stringify(u).replace(/"tone":"\w+"/g, "");
  const m = banned.exec(all);
  if (m) {
    bad++;
    console.log(`${u.id}: childish content "${m[0]}"`);
  }
}
console.log(`teach steps ${teachN}, practice steps ${practiceN}`);
console.log(bad ? `\n${bad} problem(s)` : "audit clean");
process.exit(bad ? 1 : 0);
