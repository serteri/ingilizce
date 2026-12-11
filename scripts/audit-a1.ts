/**
 * Teach-first audit: every word a learner is asked about must already appear in
 * what the path taught (this unit and earlier units) or be a basic function word.
 * Run: npx tsx scripts/audit-a1.ts
 */
import { discoverSteps, masterySteps, practiceSteps, type Step } from "../src/components/LessonRunner";
import { PRACTICE, MASTERY, PRACTICE_EXTRA, MASTERY_EXTRA, TEACH, beTag } from "../prisma/seedSentences";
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
    if (st.type === "teach_progressive" || st.type === "interleaved_dialogue") continue;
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
    } else if (st.type === "q") {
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
// Spiral units: each node may only ask what it (or an earlier node) taught.
const textOfRule = (r: import("../src/data/a1GrammarUnits").MicroRule) => [
  ...visualText(r.blocks),
  ...r.examples.map((e) => e.en),
  ...r.summaryEn,
  r.mistake.wrong,
  r.mistake.right,
  r.titleEn,
];
for (const u of A1_UNITS as A1Unit[]) {
  if (!u.spiral) continue;
  known.clear();
  u.spiral.forEach((n, i) => {
    const label = `${u.id} spiral n${i + 1}`;
    const fail = (m: string) => {
      bad++;
      console.log(`${label}: ${m}`);
    };
    n.micro.forEach((m) => {
      learn(textOfRule(m.rule));
      if (m.rule.logicTr.length < 200) fail(`${m.rule.id}: from-zero logic is too short`);
      if (m.rule.examples.length < 3 || m.rule.examples.length > 4) fail(`${m.rule.id}: needs 3-4 examples`);
    });
    n.words.forEach((w) => {
      const it = u.vocab.find((x) => x.word === w);
      if (!it) fail(`unknown word "${w}"`);
      else learn([it.word, ...it.examples.map((e) => e.en)]);
    });
    n.pronounce.forEach((p) => learn([p.text]));
    const qs = [...n.micro.flatMap((m) => m.check), ...n.review, ...n.fallback];
    for (const q of qs) {
      const miss = [...new Set(questionText(q).flatMap(toks))].filter((w) => !known.has(stem(w)) && !BASIC.has(w));
      if (miss.length) fail(`"${q.prompt}" -> ${miss.join(", ")}`);
    }
    for (const f of n.fix) {
      const miss = [...new Set(toks(f.wrong).concat(toks(f.right)))].filter((w) => !known.has(stem(w)) && !BASIC.has(w));
      if (miss.length) fail(`fix "${f.wrong}" -> ${miss.join(", ")}`);
    }
    if (n.dialogue) {
      const d = n.dialogue;
      if (d.lines.length < 4 || d.lines.length > 8) fail(`dialogue has ${d.lines.length} lines (4-8)`);
      if (d.stops.length < 1 || d.stops.length > 2) fail("dialogue needs 1-2 stops");
      for (const st of d.stops) if (!st.options.includes(d.lines[st.before]?.text)) fail(`stop ${st.before}: answer not in options`);
    } else if (!n.mastery) fail("no mini-dialogue");
    if (n.mastery && (n.db.count < 6 || n.db.count > 8 || n.fallback.length < 6)) fail("mastery needs 6-8 questions and 6 built-in ones");
    // The first node is only "I am".
    if (i === 0 && u.id === "a1-be") {
      const only = [...n.micro.flatMap((m) => [...textOfRule(m.rule), ...m.check.flatMap(questionText)]), ...n.review.flatMap(questionText)].join(" ");
      const hit = /\b(he|she|they|we|you|is|are)\b/i.exec(only);
      if (hit) fail(`node 1 must only teach I am / I'm (found "${hit[0]}")`);
    }
  });
  const slug = u.id;
  const uniq = (...src: Record<string, [string, string, string][]>[]) => new Set(src.flatMap((x) => x[slug] ?? []).map((x) => x[0])).size;
  const need = u.id === "a1-word-order" ? { t: 30, p: 28, m: 24 } : u.id === "a1-be" ? { t: 30, p: 32, m: 24 } : { t: 0, p: 24, m: 20 };
  const teachN = uniq(TEACH) + (u.id === "a1-be" ? u.concepts.reduce((n, c) => n + c.pool.length, 0) : 0);
  if (teachN < need.t) { bad++; console.log(`${slug}: TEACH pool ${teachN} < ${need.t}`); }
  if (uniq(PRACTICE, PRACTICE_EXTRA) < need.p) { bad++; console.log(`${slug}: PRACTICE pool ${uniq(PRACTICE, PRACTICE_EXTRA)} < ${need.p}`); }
  if (uniq(MASTERY, MASTERY_EXTRA) < need.m) { bad++; console.log(`${slug}: MASTERY pool ${uniq(MASTERY, MASTERY_EXTRA)} < ${need.m}`); }
  // Every new sentence must be unique across the whole database (textEn is unique).
  const taught = new Set(A1_UNITS.flatMap((x) => [...x.concepts.flatMap((c) => c.pool.map((e) => e.en)), ...x.vocab.flatMap((w) => w.examples.map((e) => e.en))]).map((t) => t.toLowerCase()));
  const newOnes = [TEACH, PRACTICE_EXTRA, MASTERY_EXTRA].flatMap((r) => Object.values(r).flat().map((x) => x[0]));
  const clash = newOnes.filter((t, i) => taught.has(t.toLowerCase()) || newOnes.indexOf(t) !== i);
  if (clash.length && u.id === "a1-word-order") { bad++; console.log(`duplicate sentences: ${clash.join(" | ")}`); }
  // A1 Unit 2: every focus tag needs 8 TEACH, 8 PRACTICE and 6 MASTERY sentences.
  if (u.id === "a1-be") {
    const per = (role: string, list: string[]) => {
      for (const t of ["be_i", "be_3sg", "be_plural", "be_neg_question"]) {
        const n = list.filter((x) => beTag(x) === t).length;
        const min = role === "MASTERY" ? 6 : 8;
        if (n < min) { bad++; console.log(`a1-be ${role} ${t}: ${n} < ${min}`); }
      }
    };
    per("TEACH", [...u.concepts.flatMap((c) => c.pool.map((e) => e.en)), ...(TEACH[slug] ?? []).map((x) => x[0])]);
    per("PRACTICE", [...PRACTICE[slug], ...(PRACTICE_EXTRA[slug] ?? [])].map((x) => x[0]));
    per("MASTERY", [...MASTERY[slug], ...(MASTERY_EXTRA[slug] ?? [])].map((x) => x[0]));
  }
  // Template sentences are forbidden everywhere in the seed pools.
  const all = [TEACH, PRACTICE, PRACTICE_EXTRA, MASTERY, MASTERY_EXTRA].flatMap((r) => Object.values(r).flat().map((x) => x[0]));
  const tpl = all.filter((t) => /in my notebook|use .* in a sentence|^I wrote /i.test(t));
  if (tpl.length) { bad++; console.log(`template sentences: ${tpl.join(" | ")}`); }
  const tags = new Set((TEACH[slug] ?? []).map((x) => x[2]));
  for (const t of ["svo_core", "place_before_time", "time_front", "adverb_position"]) if (u.id === "a1-word-order" && !tags.has(t)) { bad++; console.log(`${slug}: no TEACH for ${t}`); }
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
