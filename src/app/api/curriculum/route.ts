import { TOPICS } from "@/data/grammar";
import guideIndex from "@/data/guideIndex.json";
import { isLevel, type Level } from "@/data/levels";
import {
  grammarReferences,
  guideFiles,
  guideIdioms,
  guideWords,
} from "@/lib/curriculumDb";

/**
 * GET ?level=A1 returns the guide words of a level.
 * GET ?level=A1&kind=idioms returns the guide idioms of a level.
 * GET ?topic=<grammar topic id> returns page references in the local books.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const topicId = params.get("topic");
  const level = params.get("level");

  if (topicId !== null) {
    const topic = TOPICS.find((t) => t.id === topicId);
    if (!topic) return Response.json({ error: "Unknown topic" }, { status: 400 });
    return Response.json({ references: await grammarReferences(topic.keywords) });
  }

  if (!isLevel(level)) {
    return Response.json({ error: "level must be A1-C1" }, { status: 400 });
  }
  if (params.get("kind") === "idioms") {
    try {
      const idioms = (await guideIdioms()).filter((i) => i.level === level);
      return Response.json({ idioms });
    } catch {
      return Response.json({ idioms: [], warning: "guide idioms could not be parsed" });
    }
  }
  const files = {
    grammar: await guideFiles("grammar"),
    words: await guideFiles("words"),
    idioms: await guideFiles("idioms"),
  };
  // The static index (built by `npm run guide:index`) works on Vercel, where
  // neither the guide folder nor pdftotext exists. PDFs are read only locally.
  const indexed = (guideIndex as { word: string; pos: string; level: Level; source: string }[]).filter(
    (w) => w.level === level,
  );
  if (indexed.length > 0) return Response.json({ words: indexed, files, from: "index" });
  try {
    const words = (await guideWords()).filter((w) => w.level === level);
    return Response.json({ words, files, from: "pdf" });
  } catch {
    return Response.json({
      words: [],
      files,
      warning: "guide word lists could not be parsed (is pdftotext available?)",
    });
  }
}
