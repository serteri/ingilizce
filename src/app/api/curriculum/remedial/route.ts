import { db, dbConfigured } from "@/lib/db";
import { freshFirst, isLevelParam, shuffle, validClientId, type Seen } from "@/lib/curriculumApi";

/**
 * GET ?unitSlug=a1-word-order&focusTag=svo_core&excludeIds=1,2&clientId=...[&level=A1&count=2]
 * Fresh, unseen questions of one focusTag for the remedial loop. PRACTICE sentences first,
 * TEACH sentences only as a top-up. MASTERY is never touched, so the exam stays unseen.
 */
export async function GET(request: Request) {
  if (!dbConfigured()) return Response.json({ error: "DATABASE_URL is not set" }, { status: 503 });
  const q = new URL(request.url).searchParams;
  const unitSlug = q.get("unitSlug");
  const focusTag = q.get("focusTag");
  const clientId = q.get("clientId");
  const level = q.get("level") ?? "A1";
  const count = Math.min(6, Math.max(1, Number(q.get("count") ?? 2) || 2));
  if (!unitSlug || !/^[a-z0-9-]{2,60}$/.test(unitSlug)) return Response.json({ error: "unitSlug is required" }, { status: 400 });
  if (!focusTag || !/^[a-z0-9_]{2,40}$/.test(focusTag)) return Response.json({ error: "focusTag is required" }, { status: 400 });
  if (!validClientId(clientId)) return Response.json({ error: "clientId must be 8-64 letters, digits, - or _" }, { status: 400 });
  if (!isLevelParam(level)) return Response.json({ error: "level must be A1-C1" }, { status: 400 });
  let reject: RegExp | null = null;
  try {
    const r = q.get("reject");
    if (r && r.length <= 300) reject = new RegExp(r, "i");
  } catch {
    /* invalid pattern: ignored */
  }
  const exclude = new Set((q.get("excludeIds") ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0));

  try {
    const prisma = db();
    const [rows, seenRows] = await Promise.all([
      prisma.exampleSentence.findMany({ where: { level, unitSlug, focusTag, role: { in: ["PRACTICE", "TEACH"] } } }),
      prisma.userSeenItem.findMany({ where: { userId: clientId, itemType: "sentence" } }),
    ]);
    const seen = new Map<number, Seen>(seenRows.map((r) => [r.itemId, r]));
    const usable = rows.filter((r) => !exclude.has(r.id) && !(reject && reject.test(r.textEn)));
    const pick = (role: "PRACTICE" | "TEACH") => freshFirst(usable.filter((r) => r.role === role), seen);
    const practice = pick("PRACTICE");
    const teach = pick("TEACH");
    // Unseen PRACTICE, then unseen TEACH, then (only if nothing fresh is left) anything seen.
    const fresh = [...practice.ordered.slice(0, practice.freshCount), ...teach.ordered.slice(0, teach.freshCount)];
    const old = [...practice.ordered.slice(practice.freshCount), ...teach.ordered.slice(teach.freshCount)];
    let out = [...shuffle(fresh), ...old].slice(0, count);
    // An exam tag (or a tag with too few sentences): top up with fresh PRACTICE of the same unit.
    if (out.length < count || fresh.length < count) {
      const more = await prisma.exampleSentence.findMany({ where: { level, unitSlug, role: "PRACTICE" } });
      const taken = new Set(out.map((x) => x.id));
      const extra = freshFirst(more.filter((r) => !exclude.has(r.id) && !taken.has(r.id) && !(reject && reject.test(r.textEn))), seen);
      const freshExtra = extra.ordered.slice(0, extra.freshCount);
      out = [...out.filter((x) => (seen.get(x.id)?.seenCount ?? 0) === 0), ...freshExtra, ...out.filter((x) => (seen.get(x.id)?.seenCount ?? 0) > 0)].slice(0, count);
    }
    return Response.json({
      focusTag,
      sentences: out.map((x) => ({ id: x.id, textEn: x.textEn, textTr: x.textTr, focusTag: x.focusTag, seen: (seen.get(x.id)?.seenCount ?? 0) > 0 })),
      fresh: Math.min(count, fresh.length),
    });
  } catch (e) {
    console.error("curriculum remedial failed", e);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
