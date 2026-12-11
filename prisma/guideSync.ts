/**
 * Source books → Neon. Reads gramer/ (grammar/), words/ and idioms/ from Vercel Blob (or the
 * local guide/ folder) and writes VocabItem rows and GrammarSourceDoc rows. Idempotent.
 * Used by `prisma db seed` and by `npm run db:sync-blob`.
 */
import { createHash } from "node:crypto";
import type { PrismaClient } from "../src/generated/prisma/client";
import { guideSourceKind, listGuideFiles, guideText, skipped, type GuideSourceKind } from "../src/lib/blobGuides";
import { guideIdioms, guideWords } from "../src/lib/curriculumDb";

type Level = "A1" | "A2" | "B1" | "B2" | "C1";
type Category = "word" | "adjective" | "adverb" | "preposition" | "verb_pattern" | "idiom";

// Too childish for the adult A1 path: kept in the table but switched off.
export const CHILDISH = new Set(
  "red blue green yellow pink purple orange black white brown grey gray cat dog bird fish cow horse pig sheep duck rabbit mouse puppy kitten toy ball doll teddy football apple banana orange candy sweet balloon crayon bear lion tiger elephant monkey snake frog goose bunny teddy kite swing slide playground cartoon doll robot ghost monster fairy princess pencil eraser sandbox lollipop cookie biscuit pony".split(" "),
);

function guideCategory(pos: string): Category {
  const p = pos.toLowerCase();
  if (p.startsWith("adj")) return "adjective";
  if (p.startsWith("adv")) return "adverb";
  if (p.startsWith("prep")) return "preposition";
  if (p.includes("phrasal") || p.includes("verb pattern")) return "verb_pattern";
  return "word";
}
const cleanTerm = (t: string) => t.trim().replace(/\s+/g, " ");
const validTerm = (t: string) => /^[A-Za-z][A-Za-z' -]{1,38}[A-Za-z]$/.test(t) && !/(.)\1{3,}/.test(t) && !/^[A-Z]{2,}$/.test(t);

export type FolderReport = { files: number; records: number };
export type SyncReport = {
  source: GuideSourceKind;
  gramer: FolderReport;
  words: FolderReport;
  idioms: FolderReport;
  rejected: number;
  hiddenChildish: number;
  /** Words that were already hidden before this sync and are still hidden. */
  keptHidden: number;
  skipped: string[];
};

type Row = { term: string; level: Level; category: Category; pos: string; meaningEn: string; example: string; sourceFile: string };

export async function syncGuides(prisma: PrismaClient): Promise<SyncReport> {
  const source = await guideSourceKind();
  const report: SyncReport = {
    source,
    gramer: { files: 0, records: 0 },
    words: { files: 0, records: 0 },
    idioms: { files: 0, records: 0 },
    rejected: 0,
    hiddenChildish: 0,
    keptHidden: 0,
    skipped,
  };
  if (source === "NONE") return report;

  const [gFiles, wFiles, iFiles] = await Promise.all([listGuideFiles("grammar"), listGuideFiles("words"), listGuideFiles("idioms")]);
  report.gramer.files = gFiles.length;
  report.words.files = wFiles.length;
  report.idioms.files = iFiles.length;

  // ───────── words and idioms → VocabItem ─────────
  const items = new Map<string, Row>();
  const push = (term: string, level: Level, category: Category, extra: Partial<Row>, bucket: "words" | "idioms") => {
    const t = cleanTerm(term);
    if (!validTerm(t)) {
      report.rejected++;
      return;
    }
    const key = `${t.toLowerCase()}|${category}|${level}`;
    if (items.has(key)) return;
    items.set(key, { term: t.toLowerCase(), level, category, pos: "", meaningEn: "", example: "", sourceFile: "", ...extra });
    report[bucket].records++;
  };
  try {
    for (const w of await guideWords()) push(w.word, w.level, guideCategory(w.pos), { pos: w.pos, sourceFile: w.source }, "words");
  } catch (e) {
    skipped.push(`words: ${(e as Error).message.split("\n")[0]}`);
  }
  try {
    for (const i of await guideIdioms()) push(i.term, i.level, "idiom", { meaningEn: i.meaning, example: i.example, sourceFile: i.source }, "idioms");
  } catch {
    skipped.push("idioms could not be parsed");
  }
  // Words hidden earlier (childish list or db:review) must never come back from a sync.
  const hiddenBefore = (await prisma.vocabItem.findMany({ where: { source: "guide", isActive: false }, select: { id: true } })).map((x) => x.id);
  const list = [...items.values()];
  for (let i = 0; i < list.length; i += 100) {
    await prisma.$transaction(
      list.slice(i, i + 100).map((r) =>
        prisma.vocabItem.upsert({
          where: { term_category_level: { term: r.term, category: r.category, level: r.level } },
          // isActive is never touched on update, so words hidden by review stay hidden.
          update: { pos: r.pos, meaningEn: r.meaningEn, example: r.example, sourceFile: r.sourceFile },
          create: { ...r, source: "guide", isActive: true },
        }),
      ),
    );
  }
  if (hiddenBefore.length) {
    report.keptHidden = (await prisma.vocabItem.updateMany({ where: { id: { in: hiddenBefore }, isActive: true }, data: { isActive: false } })).count + hiddenBefore.length;
  }
  report.hiddenChildish = (
    await prisma.vocabItem.updateMany({ where: { source: "guide", term: { in: [...CHILDISH] }, isActive: true }, data: { isActive: false } })
  ).count;

  // ───────── gramer/ → GrammarSourceDoc ─────────
  const seenNames = new Set<string>();
  for (const f of gFiles) {
    if (seenNames.has(f.name)) {
      skipped.push(`${f.folder}/${f.name}: duplicate filename ignored`);
      continue;
    }
    seenNames.add(f.name);
    const text = (await guideText(f)).replace(/\u0000/g, "");
    if (!text.trim()) continue;
    const checksum = createHash("sha256").update(text).digest("hex");
    const title = f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
    const level = (/\b(A1|A2|B1|B2|C1)\b/i.exec(f.name)?.[1]?.toUpperCase() ?? null) as Level | null;
    const old = await prisma.grammarSourceDoc.findUnique({ where: { filename: f.name }, select: { checksum: true } });
    if (!old) await prisma.grammarSourceDoc.create({ data: { filename: f.name, level, title, content: text, checksum } });
    else if (old.checksum !== checksum) await prisma.grammarSourceDoc.update({ where: { filename: f.name }, data: { level, title, content: text, checksum } });
    report.gramer.records++;
  }
  return report;
}

export function printReport(r: SyncReport) {
  console.log("\n=== Guide sync report ===");
  console.log(`source: ${r.source}${r.source === "NONE" ? " (no Blob credentials and no local guide/ folder)" : ""}`);
  console.log(`gramer/ : ${r.gramer.files} file(s), ${r.gramer.records} GrammarSourceDoc row(s)`);
  console.log(`words/  : ${r.words.files} file(s), ${r.words.records} VocabItem row(s)`);
  console.log(`idioms/ : ${r.idioms.files} file(s), ${r.idioms.records} VocabItem row(s)`);
  console.log(`filtered out as broken/odd: ${r.rejected}; hidden as childish: ${r.hiddenChildish}; kept hidden from earlier reviews: ${r.keptHidden}`);
  if (r.skipped.length) {
    console.log(`skipped (${r.skipped.length}):`);
    for (const s of r.skipped.slice(0, 20)) console.log(`  - ${s}`);
  }
}
