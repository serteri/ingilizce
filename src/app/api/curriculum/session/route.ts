import { db, dbConfigured } from "@/lib/db";
import { freshFirst, isLevelParam, isRole, shuffle, validClientId, type Seen } from "@/lib/curriculumApi";

const CATEGORIES = ["word", "adjective", "adverb", "preposition", "verb_pattern"] as const;
const clampInt = (v: string | null, def: number, min: number, max: number) => {
  const n = v === null || v.trim() === "" ? NaN : Number(v);
  return Number.isInteger(n) ? Math.min(max, Math.max(min, n)) : def;
};

/**
 * GET ?level=A1&unit=1&role=TEACH|PRACTICE|MASTERY&clientId=...[&sentences=6&vocab=6&source=curated|guide]
 * Lesson sessions use curated words only (default), so nothing untaught is ever asked.
 * source=guide returns the level's guide words instead, for browsing and review. Returns items this device has not seen yet first. The role filter is strict: a TEACH
 * sentence never comes back for MASTERY. Nothing is marked as seen here; POST /seen does that.
 */
export async function GET(request: Request) {
  if (!dbConfigured()) return Response.json({ error: "DATABASE_URL is not set" }, { status: 503 });
  const q = new URL(request.url).searchParams;
  const level = q.get("level");
  const role = q.get("role");
  const clientId = q.get("clientId");
  const order = Number(q.get("unit"));
  if (!isLevelParam(level)) return Response.json({ error: "level must be A1-C1" }, { status: 400 });
  if (!isRole(role)) return Response.json({ error: "role must be TEACH, PRACTICE or MASTERY" }, { status: 400 });
  if (!validClientId(clientId)) return Response.json({ error: "clientId must be 8-64 letters, digits, - or _" }, { status: 400 });
  if (!Number.isInteger(order) || order < 1) return Response.json({ error: "unit must be a positive integer" }, { status: 400 });
  const wantSentences = clampInt(q.get("sentences"), 6, 1, 30);
  const wantVocab = clampInt(q.get("vocab"), 6, 0, 30);
  const guide = q.get("source") === "guide";
  const tag = q.get("tag");
  const exclude = new Set((q.get("exclude") ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0));
  const withSpiral = q.get("spiral") === "1";

  try {
    const prisma = db();
    const unit = await prisma.grammarUnit.findFirst({ where: { level, order } });
    if (!unit) return Response.json({ error: `No ${level} unit ${order}` }, { status: 404 });

    const [sentencePool, unitVocab, levelVocab, seenRows] = await Promise.all([
      prisma.exampleSentence.findMany({ where: { level, unitSlug: unit.slug, role } }),
      guide
        ? Promise.resolve([])
        : prisma.vocabItem.findMany({ where: { level, unitSlug: unit.slug, source: "curated", isActive: true, category: { in: [...CATEGORIES] } } }),
      guide
        ? prisma.vocabItem.findMany({ where: { level, source: "guide", isActive: true, category: { in: [...CATEGORIES] } }, take: 4000 })
        : Promise.resolve([]),
      prisma.userSeenItem.findMany({ where: { userId: clientId } }),
    ]);
    const seen = (type: "vocab" | "sentence") =>
      new Map<number, Seen>(seenRows.filter((r) => r.itemType === type).map((r) => [r.itemId, r]));
    const seenVocab = seen("vocab");

    const s = freshFirst(
      sentencePool.filter((x) => !exclude.has(x.id) && (!tag || x.focusTag === tag)),
      seen("sentence"),
    );
    const sentences = s.ordered.slice(0, wantSentences);

    // Balanced mix: categories take turns in a random order, and every unseen word (unit words
    // before level words) is used before any word the device has already seen.
    const lanes = shuffle([...CATEGORIES]).map((category) => {
      const own = freshFirst(unitVocab.filter((v) => v.category === category), seenVocab);
      const wide = freshFirst(levelVocab.filter((v) => v.category === category), seenVocab);
      return {
        fresh: [...own.ordered.slice(0, own.freshCount), ...wide.ordered.slice(0, wide.freshCount)],
        old: [...own.ordered.slice(own.freshCount), ...wide.ordered.slice(wide.freshCount)],
      };
    });
    const vocab: (typeof unitVocab)[number][] = [];
    for (const key of ["fresh", "old"] as const) {
      for (let round = 0; vocab.length < wantVocab; round++) {
        let added = false;
        for (const lane of lanes) {
          const next = lane[key][round];
          if (next && vocab.length < wantVocab) {
            vocab.push(next);
            added = true;
          }
        }
        if (!added) break;
      }
    }

    // Example sentences of each word (TEACH sentences that belong to it).
    const examplesOf = new Map<number, { en: string; tr: string }[]>();
    if (vocab.length) {
      const ex = await prisma.exampleSentence.findMany({ where: { vocabItemId: { in: vocab.map((v) => v.id) }, role: "TEACH" } });
      for (const e of shuffle(ex)) examplesOf.set(e.vocabItemId!, [...(examplesOf.get(e.vocabItemId!) ?? []), { en: e.textEn, tr: e.textTr }]);
    }

    return Response.json({
      unit: { slug: unit.slug, order: unit.order, title: unit.title, ...(withSpiral ? { spiral: unit.spiralJson } : {}) },
      role,
      sentences: sentences.map((x) => ({
        id: x.id,
        textEn: x.textEn,
        textTr: x.textTr,
        focusTag: x.focusTag,
        vocabItemId: x.vocabItemId,
        seen: (seenRows.find((r) => r.itemType === "sentence" && r.itemId === x.id)?.seenCount ?? 0) > 0,
      })),
      vocab: vocab.map((v) => ({
        id: v.id,
        term: v.term,
        category: v.category,
        ipa: v.ipa,
        meaningTr: v.meaningTr,
        source: v.source,
        examples: (examplesOf.get(v.id) ?? []).slice(0, 3),
        seen: (seenVocab.get(v.id)?.seenCount ?? 0) > 0,
      })),
      pool: { sentences: sentencePool.length, unseenSentences: s.freshCount },
      // true when no unseen sentence is left for this role, so repeats are now unavoidable
      exhausted: s.freshCount === 0 && sentencePool.length > 0,
    });
  } catch (e) {
    console.error("curriculum session failed", e);
    return Response.json({ error: "Database error" }, { status: 500 });
  }
}
