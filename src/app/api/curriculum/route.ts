import { TOPICS } from "@/data/grammar";
import guideIndex from "@/data/guideIndex.json";
import { isLevel, type Level } from "@/data/levels";
import { db, dbConfigured } from "@/lib/db";

/**
 * Library API. Everything is read from Neon (VocabItem, GrammarSourceDoc); nothing touches the
 * filesystem or Vercel Blob. The books reach Neon through `npm run db:sync-blob`.
 *
 * GET ?level=A1                → source words of a level (VocabItem, source guide)
 * GET ?level=A1&kind=idioms    → idioms of a level
 * GET ?topic=<topic id>        → pages of the source grammar books that discuss the topic
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const topicId = params.get("topic");
  const level = params.get("level");

  if (topicId !== null) {
    const topic = TOPICS.find((t) => t.id === topicId);
    if (!topic) return Response.json({ error: "Unknown topic" }, { status: 400 });
    if (!dbConfigured()) return Response.json({ references: [] });
    try {
      const docs = await db().grammarSourceDoc.findMany({ select: { filename: true, content: true } });
      const references = docs
        .map((d) => {
          const pages = d.content
            .toLowerCase()
            .split("\f")
            // The first pages are covers and tables of contents.
            .map((text, i) => ({ page: i + 1, hits: i < 12 ? 0 : topic.keywords.reduce((n, k) => n + text.split(k).length - 1, 0) }))
            .filter((p) => p.hits >= 3)
            .sort((a, b) => b.hits - a.hits)
            .slice(0, 4)
            .map((p) => p.page)
            .sort((a, b) => a - b);
          return { file: d.filename, pages };
        })
        .filter((r) => r.pages.length > 0);
      return Response.json({ references });
    } catch {
      return Response.json({ references: [] });
    }
  }

  if (!isLevel(level)) return Response.json({ error: "level must be A1-C1" }, { status: 400 });

  if (dbConfigured()) {
    try {
      const prisma = db();
      if (params.get("kind") === "idioms") {
        const rows = await prisma.vocabItem.findMany({
          where: { level, category: "idiom", source: "guide", isActive: true },
          orderBy: { term: "asc" },
        });
        return Response.json({
          idioms: rows.map((r) => ({ term: r.term, meaning: r.meaningEn, example: r.example, level: r.level, source: r.sourceFile })),
          from: "db",
        });
      }
      const rows = await prisma.vocabItem.findMany({
        where: { level, source: "guide", isActive: true, category: { not: "idiom" } },
        orderBy: [{ term: "asc" }],
      });
      if (rows.length > 0) {
        return Response.json({ words: rows.map((r) => ({ word: r.term, pos: r.pos, level: r.level, source: r.sourceFile })), from: "db" });
      }
    } catch (e) {
      console.error("library read failed", e);
    }
  }
  if (params.get("kind") === "idioms") return Response.json({ idioms: [], warning: "no idioms in the database yet (run npm run db:sync-blob)" });
  // No database or nothing synced yet: the static index (if any), else the client shows its built-in list.
  const indexed = (guideIndex as { word: string; pos: string; level: Level; source: string }[]).filter((w) => w.level === level);
  return Response.json({ words: indexed, from: indexed.length ? "index" : "empty" });
}
