import { db, dbConfigured } from "@/lib/db";
import { validClientId } from "@/lib/curriculumApi";

type Item = { type: "vocab" | "sentence"; id: number; mastered?: boolean };

const isItem = (x: unknown): x is Item => {
  const i = x as Item;
  return !!i && (i.type === "vocab" || i.type === "sentence") && Number.isInteger(i.id) && i.id > 0;
};

/**
 * POST { clientId, items: [{ type: "vocab" | "sentence", id, mastered? }] }
 * Adds one to seenCount and refreshes lastSeenAt. Unknown ids are ignored.
 */
export async function POST(request: Request) {
  if (!dbConfigured()) return Response.json({ error: "DATABASE_URL is not set" }, { status: 503 });
  let body: { clientId?: unknown; items?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body must be JSON" }, { status: 400 });
  }
  if (!validClientId(body.clientId)) return Response.json({ error: "clientId must be 8-64 letters, digits, - or _" }, { status: 400 });
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100 || !body.items.every(isItem)) {
    return Response.json({ error: "items must be 1-100 of { type, id }" }, { status: 400 });
  }
  const userId = body.clientId;
  // The same id twice in one call still counts once.
  const items = [...new Map((body.items as Item[]).map((i) => [`${i.type}:${i.id}`, i])).values()];

  try {
    const prisma = db();
    const [vocab, sentences] = await Promise.all([
      prisma.vocabItem.findMany({ where: { id: { in: items.filter((i) => i.type === "vocab").map((i) => i.id) } }, select: { id: true } }),
      prisma.exampleSentence.findMany({ where: { id: { in: items.filter((i) => i.type === "sentence").map((i) => i.id) } }, select: { id: true } }),
    ]);
    const known = new Set([...vocab.map((v) => `vocab:${v.id}`), ...sentences.map((s) => `sentence:${s.id}`)]);
    const valid = items.filter((i) => known.has(`${i.type}:${i.id}`));
    const now = new Date();
    await prisma.$transaction(
      valid.map((i) =>
        prisma.userSeenItem.upsert({
          where: { userId_itemType_itemId: { userId, itemType: i.type, itemId: i.id } },
          create: { userId, itemType: i.type, itemId: i.id, seenCount: 1, lastSeenAt: now, mastered: !!i.mastered },
          update: { seenCount: { increment: 1 }, lastSeenAt: now, ...(i.mastered !== undefined ? { mastered: i.mastered } : {}) },
        }),
      ),
    );
    return Response.json({ updated: valid.length, ignored: items.length - valid.length });
  } catch (e) {
    console.error("curriculum seen failed", e);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
