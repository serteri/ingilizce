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
import { beTag, MASTERY, MASTERY_EXTRA, PRACTICE, PRACTICE_EXTRA, TEACH, type S } from "./seedSentences";
import { SPIRALS } from "../src/data/spirals";
import { printReport, syncGuides, type SyncReport } from "./guideSync";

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

async function main() {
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
    // A1 Unit 2 tags come from the sentence itself (be_i / be_3sg / be_plural / be_neg_question).
    const focusTag = r.unitSlug === "a1-be" && r.focusTag !== "vocab" ? beTag(r.textEn) : r.focusTag;
    rows.set(key, { ...r, focusTag, textEn: r.textEn.trim() });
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

  // createMany skips rows that exist, so re-tag the A1 Unit 2 sentences that were seeded before.
  for (const r of all.filter((x) => x.unitSlug === "a1-be" && x.focusTag !== "vocab")) {
    await prisma.exampleSentence.updateMany({ where: { textEn: r.textEn }, data: { focusTag: r.focusTag } });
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

  // ───────── source books (Vercel Blob or local guide/) → VocabItem + GrammarSourceDoc ─────────
  let sync: SyncReport | null = null;
  try {
    sync = await syncGuides(prisma);
  } catch (e) {
    console.error(`guide sync skipped: ${(e as Error).message.split("\n")[0]}`);
  }

  // ───────── report ─────────
  console.log("\n=== Seed report ===");
  if (sync) printReport(sync);
  console.log(`sentences prepared ${all.length}, duplicates dropped ${dropped}`);
  const vocab = await prisma.vocabItem.groupBy({ by: ["level", "category", "source"], where: { isActive: true }, _count: true, orderBy: [{ level: "asc" }, { category: "asc" }] });
  console.log("\nVocabItem (active) by level / category / source:");
  for (const r of vocab) console.log(`  ${r.level}  ${r.category.padEnd(13)} ${r.source.padEnd(8)} ${r._count}`);
  const sent = await prisma.exampleSentence.groupBy({ by: ["level", "role"], _count: true, orderBy: [{ level: "asc" }, { role: "asc" }] });
  console.log("\nExampleSentence by level / role:");
  for (const r of sent) console.log(`  ${r.level}  ${r.role.padEnd(9)} ${r._count}`);
  const g = await prisma.grammarUnit.groupBy({ by: ["level"], _count: true, orderBy: { level: "asc" } });
  console.log("\nGrammarUnit by level:", g.map((x) => `${x.level}=${x._count}`).join(" "));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
