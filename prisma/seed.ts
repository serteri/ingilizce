/**
 * Idempotent seed for the dynamic curriculum. Run: npx prisma db seed
 *
 *  - curated A1 vocabulary and sentences come from src/data (hand-written, adult)
 *  - PRACTICE / MASTERY sentences come from prisma/seedSentences.ts
 *  - guide/ words and idioms (local books, headwords only) are imported when the folder
 *    and pdftotext exist; broken or odd entries are filtered out
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";
import { A1_UNITS } from "../src/data/a1GrammarUnits";
import { TOPICS } from "../src/data/grammar";
import { MASTERY, MASTERY_EXTRA, PRACTICE, PRACTICE_EXTRA, TEACH, type S } from "./seedSentences";
import { SPIRALS } from "../src/data/spirals";

type Level = "A1" | "A2" | "B1" | "B2" | "C1";
type Category = "word" | "adjective" | "adverb" | "preposition" | "verb_pattern" | "idiom";

// `prisma db seed` runs this file directly, so load .env files like Next.js does.
for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    /* file missing: fine */
  }
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Point it at the Neon database first.");
  process.exit(1);
}
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

// Too childish for the adult A1 path: kept in the table but switched off.
const CHILDISH = new Set(
  "red blue green yellow pink purple orange black white brown grey gray cat dog bird fish cow horse pig sheep duck rabbit mouse puppy kitten toy ball doll teddy football apple banana orange candy sweet balloon crayon bear lion tiger elephant monkey snake frog goose bunny teddy kite swing slide playground cartoon doll robot ghost monster fairy princess pencil eraser sandbox lollipop cookie biscuit pony".split(" "),
);

const TAGS: Record<string, [string, string]> = {
  "a1-word-order": ["svompt", "svompt"],
  "a1-be": ["be_verb", "be_verb"],
  "a1-have-there": ["have", "there_is"],
  "a1-present-simple": ["present_simple", "present_simple"],
  "a1-present-continuous": ["present_continuous", "present_continuous"],
  "a1-questions-possessives": ["wh_question", "possessive"],
  "a1-can-imperatives": ["can", "imperative"],
  "a1-prepositions-frequency": ["preposition", "adverb"],
};

/** Maps the path's word kind (and phrase shape) to a database category. */
function curatedCategory(kind: string, term: string): Category {
  if (kind === "adjective") return "adjective";
  if (kind === "adverb") return "adverb";
  if (kind === "preposition") return "preposition";
  if (kind === "word") return "word";
  if (/^(at|in|on|by|next|near|over)\b/i.test(term)) return "preposition";
  if (/^(every|half past|right now|at the moment)/i.test(term)) return "adverb";
  if (/^(whose|how|what|excuse|hold|be careful|no problem|sit|let's|please)/i.test(term)) return "idiom";
  return "verb_pattern";
}

function guideCategory(pos: string): Category {
  const p = pos.toLowerCase();
  if (p.startsWith("adj")) return "adjective";
  if (p.startsWith("adv")) return "adverb";
  if (p.startsWith("prep")) return "preposition";
  if (p.includes("phrasal") || p.includes("verb pattern")) return "verb_pattern";
  return "word";
}

const cleanTerm = (t: string) => t.trim().replace(/\s+/g, " ");
const validTerm = (t: string) =>
  /^[A-Za-z][A-Za-z' -]{1,38}[A-Za-z]$/.test(t) && !/(.)\1{3,}/.test(t) && !/^[A-Z]{2,}$/.test(t);

async function main() {
  const report = new Map<string, number>();
  const bump = (k: string, n = 1) => report.set(k, (report.get(k) ?? 0) + n);

  // ───────── curated A1 vocabulary ─────────
  for (const u of A1_UNITS) {
    for (const w of u.vocab) {
      const category = curatedCategory(w.kind, w.word);
      await prisma.vocabItem.upsert({
        where: { term_category_level: { term: w.word, category, level: "A1" } },
        update: { ipa: w.ipa, meaningTr: w.tr, unitSlug: u.id, source: "curated", isActive: true },
        create: { term: w.word, category, level: "A1", ipa: w.ipa, meaningTr: w.tr, unitSlug: u.id, source: "curated" },
      });
    }
  }
  const curated = await prisma.vocabItem.findMany({ where: { source: "curated" }, select: { id: true, term: true, unitSlug: true } });
  const vocabId = new Map(curated.map((v) => [`${v.unitSlug}|${v.term}`, v.id]));

  // ───────── sentences: first writer wins, so one sentence = one role ─────────
  type Row = { level: Level; unitSlug: string; vocabItemId: number | null; role: "TEACH" | "PRACTICE" | "MASTERY"; textEn: string; textTr: string; focusTag: string };
  const rows = new Map<string, Row>();
  let dropped = 0;
  const add = (r: Row) => {
    const key = r.textEn.trim().toLowerCase();
    if (rows.has(key)) {
      dropped++;
      return;
    }
    rows.set(key, { ...r, textEn: r.textEn.trim() });
  };
  for (const u of A1_UNITS) {
    const [t0, t1] = TAGS[u.id];
    u.concepts.forEach((c, i) => c.pool.forEach((s) => add({ level: "A1", unitSlug: u.id, vocabItemId: null, role: "TEACH", textEn: s.en, textTr: s.tr, focusTag: i === 0 ? t0 : t1 })));
    for (const w of u.vocab) {
      const id = vocabId.get(`${u.id}|${w.word}`) ?? null;
      w.examples.forEach((e) => add({ level: "A1", unitSlug: u.id, vocabItemId: id, role: "TEACH", textEn: e.en, textTr: e.tr, focusTag: "vocab" }));
    }
  }
  const extra = (role: "TEACH" | "PRACTICE" | "MASTERY", src: Record<string, S[]>) => {
    for (const [slug, list] of Object.entries(src)) {
      for (const [en, tr, tag] of list) add({ level: "A1", unitSlug: slug, vocabItemId: null, role, textEn: en, textTr: tr, focusTag: tag });
    }
  };
  extra("TEACH", TEACH);
  extra("PRACTICE", PRACTICE);
  extra("PRACTICE", PRACTICE_EXTRA);
  extra("MASTERY", MASTERY);
  extra("MASTERY", MASTERY_EXTRA);
  const all = [...rows.values()];
  for (let i = 0; i < all.length; i += 200) {
    await prisma.exampleSentence.createMany({ data: all.slice(i, i + 200), skipDuplicates: true });
  }

  // ───────── grammar units ─────────
  const grammar: Prisma.GrammarUnitCreateManyInput[] = A1_UNITS.map((u) => ({
    level: "A1",
    order: u.no,
    slug: u.id,
    title: u.title,
    summaryEn: u.subtitle,
    summaryTr: u.concepts[0].rule.tr,
    rulesJson: u.concepts.map((c) => ({ title: c.rule.title, points: c.rule.points, tr: c.rule.tr, mistakes: c.mistakes })) as unknown as Prisma.InputJsonValue,
    // The live lesson plan: the engine reads it from the database (the .ts copy is the offline fallback).
    ...(SPIRALS[u.id] ? { spiralJson: SPIRALS[u.id] as unknown as Prisma.InputJsonValue } : {}),
  }));
  const perLevel = new Map<string, number>();
  for (const t of TOPICS) {
    if (t.level === "A1") continue;
    const order = (perLevel.get(t.level) ?? 0) + 1;
    perLevel.set(t.level, order);
    grammar.push({
      level: t.level,
      order,
      slug: t.id,
      title: t.title,
      summaryEn: t.focus,
      summaryTr: t.summary,
      rulesJson: t.sections as unknown as Prisma.InputJsonValue,
    });
  }
  for (const g of grammar) {
    await prisma.grammarUnit.upsert({ where: { slug: g.slug }, update: g, create: g });
  }

  // ───────── guide/ import (optional: needs the local folder and pdftotext) ─────────
  let guideNote = "";
  try {
    const cur = await import("../src/lib/curriculumDb");
    const folders = await Promise.all((["words", "grammar", "idioms"] as const).map(async (f) => `${f}: ${(await cur.guideFiles(f)).length} file(s)`));
    guideNote = folders.join(", ");
    if (folders.every((f) => f.includes(": 0 file"))) guideNote += " — guide/ was not found here, so only curated content was seeded";
    const items = new Map<string, Prisma.VocabItemCreateManyInput>();
    let rejected = 0;
    const push = (term: string, level: Level, category: Category) => {
      const t = cleanTerm(term);
      if (!validTerm(t)) {
        rejected++;
        return;
      }
      items.set(`${t.toLowerCase()}|${category}|${level}`, { term: t.toLowerCase(), level, category, source: "guide", isActive: true });
    };
    for (const w of await cur.guideWords()) push(w.word, w.level, guideCategory(w.pos));
    try {
      for (const i of await cur.guideIdioms()) push(i.term, i.level, "idiom");
    } catch {
      guideNote += " (idioms could not be parsed)";
    }
    const list = [...items.values()];
    for (let i = 0; i < list.length; i += 500) await prisma.vocabItem.createMany({ data: list.slice(i, i + 500), skipDuplicates: true });
    console.log(`guide import: ${list.length} usable entries, ${rejected} filtered out as broken/odd`);
  } catch (e) {
    guideNote = `skipped (${(e as Error).message.split("\n")[0]}). Put the books in guide/words|grammar|idioms and install pdftotext, then run the seed again.`;
  }

  // Childish words stay in the table but never appear.
  const hidden = await prisma.vocabItem.updateMany({
    where: { source: "guide", term: { in: [...CHILDISH] }, isActive: true },
    data: { isActive: false },
  });
  bump("guide words hidden as childish", hidden.count);

  // ───────── report ─────────
  console.log("\n=== Seed report ===");
  console.log(`guide folders: ${guideNote}`);
  console.log(`sentences prepared ${all.length}, duplicates dropped ${dropped}`);
  const vocab = await prisma.vocabItem.groupBy({ by: ["level", "category", "source"], where: { isActive: true }, _count: true, orderBy: [{ level: "asc" }, { category: "asc" }] });
  console.log("\nVocabItem (active) by level / category / source:");
  for (const r of vocab) console.log(`  ${r.level}  ${r.category.padEnd(13)} ${r.source.padEnd(8)} ${r._count}`);
  const sent = await prisma.exampleSentence.groupBy({ by: ["level", "role"], _count: true, orderBy: [{ level: "asc" }, { role: "asc" }] });
  console.log("\nExampleSentence by level / role:");
  for (const r of sent) console.log(`  ${r.level}  ${r.role.padEnd(9)} ${r._count}`);
  const g = await prisma.grammarUnit.groupBy({ by: ["level"], _count: true, orderBy: { level: "asc" } });
  console.log("\nGrammarUnit by level:", g.map((x) => `${x.level}=${x._count}`).join(" "));
  for (const [k, n] of report) console.log(`${k}: ${n}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
