import { TOPICS } from "@/data/grammar";
import { isLevel } from "@/data/levels";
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
  try {
    const words = (await guideWords()).filter((w) => w.level === level);
    return Response.json({ words, files });
  } catch {
    return Response.json({
      words: [],
      files,
      warning: "guide word lists could not be parsed (is pdftotext available?)",
    });
  }
}
