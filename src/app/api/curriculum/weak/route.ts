import { db, dbConfigured } from "@/lib/db";
import { validClientId } from "@/lib/curriculumApi";

/** POST {clientId, unitSlug, focusTag}: counts one more mistake on that focus tag. */
export async function POST(request: Request) {
  if (!dbConfigured()) return Response.json({ error: "DATABASE_URL is not set" }, { status: 503 });
  let body: { clientId?: unknown; unitSlug?: unknown; focusTag?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { clientId, unitSlug, focusTag } = body;
  if (!validClientId(clientId)) return Response.json({ error: "clientId must be 8-64 letters, digits, - or _" }, { status: 400 });
  if (typeof unitSlug !== "string" || !/^[a-z0-9-]{2,60}$/.test(unitSlug)) return Response.json({ error: "unitSlug is required" }, { status: 400 });
  if (typeof focusTag !== "string" || !/^[a-z0-9_]{2,40}$/.test(focusTag)) return Response.json({ error: "focusTag is required" }, { status: 400 });
  try {
    const row = await db().userWeakSpot.upsert({
      where: { userId_unitSlug_focusTag: { userId: clientId, unitSlug, focusTag } },
      update: { wrongCount: { increment: 1 }, lastWrongAt: new Date() },
      create: { userId: clientId, unitSlug, focusTag, wrongCount: 1 },
    });
    return Response.json({ wrongCount: row.wrongCount });
  } catch (e) {
    console.error("curriculum weak failed", e);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
