/**
 * Server-only reader for the local books in `guide/`. Only headwords, CEFR
 * levels and page numbers are extracted; book text is never copied out.
 */
import { LEVELS, type Level } from "@/data/levels";
import { guideText, listGuideFiles, type GuideFileInfo } from "./blobGuides";

export type GuideWord = { word: string; pos: string; level: Level; source: string };
export type GuideReference = { file: string; pages: number[] };
export type GuideIdiom = {
  term: string;
  meaning: string;
  /** A quoted sentence from a guide file that uses the idiom, when found. */
  example: string;
  level: Level;
  source: string;
};
export type Folder = "grammar" | "words" | "idioms";

/** Supported source files of a folder, from Vercel Blob or the local guide/ folder. */
export async function guideFiles(folder: Folder): Promise<GuideFileInfo[]> {
  return listGuideFiles(folder);
}

const cache = new Map<string, Promise<unknown>>();

/** Parses once per server process; failures are retried next time. */
function once<T>(key: string, make: () => Promise<T>): Promise<T> {
  let hit = cache.get(key) as Promise<T> | undefined;
  if (!hit) {
    hit = make();
    cache.set(key, hit);
    hit.catch(() => cache.delete(key));
  }
  return hit;
}

// "abandon v. B2", "about prep., adv. A1, adj. B1": the first level wins.
const OXFORD_ENTRY =
  /^([A-Za-z][A-Za-z'’\- ]*?)(?:\s*\([^)]*\))?\s+((?:n|v|adj|adv|prep|pron|det|conj|exclam|number|modal v|auxiliary v)\.).*?\b(A1|A2|B1|B2)\b/;

function parseOxford(text: string, source: string): GuideWord[] {
  const out: GuideWord[] = [];
  for (const cell of text.split(/\n|\f|\s{2,}/)) {
    const m = OXFORD_ENTRY.exec(cell.trim());
    if (m) out.push({ word: m[1].trim(), pos: m[2], level: m[3] as Level, source });
  }
  return out;
}

/** The Academic Word List is one word per column cell after "List 1". */
function parseAcademic(text: string, source: string): GuideWord[] {
  const start = text.search(/^\s*List 1/m);
  if (start < 0) return [];
  return text
    .slice(start)
    .split(/\n|\f|\s{2,}/)
    .map((c) => c.trim())
    .filter((c) => /^[a-z]{4,}$/.test(c))
    .map((word) => ({ word, pos: "", level: "C1" as const, source }));
}

/** Rows like "abandon, v., B2" or {"word","pos","level"}; rows without a CEFR level are skipped. */
function parseSimpleWords(text: string, f: GuideFileInfo): GuideWord[] {
  const out: GuideWord[] = [];
  const push = (word: unknown, pos: unknown, level: unknown) => {
    const lv = String(level ?? "").toUpperCase();
    if (typeof word === "string" && word.trim() && (LEVELS as readonly string[]).includes(lv)) {
      out.push({ word: word.trim(), pos: typeof pos === "string" ? pos : "", level: lv as Level, source: f.name });
    }
  };
  if (f.ext === ".json") {
    try {
      const data = JSON.parse(text) as unknown;
      for (const r of Array.isArray(data) ? data : []) {
        if (r && typeof r === "object") {
          const o = r as Record<string, unknown>;
          push(o.word ?? o.term, o.pos, o.level);
        }
      }
    } catch {
      /* not valid json: skipped */
    }
    return out;
  }
  for (const line of text.split(/\r?\n/)) {
    const cells = line.split(/[,;\t|]/).map((c) => c.trim());
    const level = cells.find((c) => /^(A1|A2|B1|B2|C1)$/i.test(c));
    if (cells[0] && level) push(cells[0], cells.find((c) => /^[a-z]{1,6}\.?$/.test(c) && c !== cells[0]) ?? "", level);
  }
  return out;
}

/** Word lists merged into one A1 → C1 ordered vocabulary. */
export function guideWords(): Promise<GuideWord[]> {
  return once("words", async () => {
    const files = await guideFiles("words");
    const parse = async (pattern: RegExp, parser: typeof parseOxford) => {
      const f = files.find((x) => x.ext === ".pdf" && pattern.test(x.name));
      if (!f) return [];
      return parser(await guideText(f), f.name);
    };
    // Plain text, markdown, csv or json lists: one word per row, with a CEFR level.
    const simple: GuideWord[] = [];
    for (const f of files.filter((x) => x.ext !== ".pdf")) simple.push(...parseSimpleWords(await guideText(f), f));
    const all = [
      ...(await parse(/oxford/i, parseOxford)),
      // Academic words not already graded by Oxford count as advanced.
      ...(await parse(/academic/i, parseAcademic)),
      ...simple,
    ];
    const seen = new Set<string>();
    return all
      .filter((w) => {
        const k = w.word.toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .sort(
        (a, b) =>
          LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) ||
          a.word.length - b.word.length,
      );
  });
}

function pagesOf(f: GuideFileInfo): Promise<string[]> {
  return once(`pages:${f.key}`, async () => {
    const text = await guideText(f);
    return text.toLowerCase().split("\f");
  });
}

/** Pages of each local grammar book that discuss the topic most. */
export async function grammarReferences(keywords: string[]): Promise<GuideReference[]> {
  const files = await guideFiles("grammar");
  const found = await Promise.all(
    files.map(async (info) => {
      const file = info.name;
      try {
        const pages = await pagesOf(info);
        const scored = pages
          // The first pages are covers and tables of contents.
          .map((text, i) => ({
            page: i + 1,
            hits: i < 12 ? 0 : keywords.reduce((n, k) => n + text.split(k).length - 1, 0),
          }))
          .filter((p) => p.hits >= 3)
          .sort((a, b) => b.hits - a.hits)
          .slice(0, 4)
          .map((p) => p.page)
          .sort((a, b) => a - b);
        return { file, pages: scored };
      } catch {
        return { file, pages: [] };
      }
    }),
  );
  return found.filter((r) => r.pages.length > 0);
}

/** Rows of a two-column "IDIOM    MEANING" table. */
function parseIdiomTable(text: string, source: string) {
  const out: { term: string; meaning: string; source: string }[] = [];
  let started = false;
  // pdftotext writes CRLF line ends on Windows.
  for (const line of text.split(/\r?\n|\f/)) {
    // Only the capitalised header marks a table whose columns line up row by
    // row; books with side-by-side paragraphs would pair the wrong texts.
    if (/^\s*IDIOM\s{2,}MEANING/.test(line)) {
      started = true;
      continue;
    }
    if (!started) continue;
    const m = /^(\S.*?)\s{2,}(\S.*)$/.exec(line);
    if (m) {
      out.push({ term: m[1].trim(), meaning: m[2].trim(), source });
    } else if (out.length && /^\s{20,}\S/.test(line)) {
      // A wrapped meaning continues on an indented line.
      out[out.length - 1].meaning += ` ${line.trim()}`;
    }
  }
  return out;
}

/** "idiom | meaning", "idiom, meaning", tab-separated rows or json {term, meaning}. */
function parseSimpleIdioms(text: string, f: GuideFileInfo) {
  const out: { term: string; meaning: string; source: string }[] = [];
  if (f.ext === ".json") {
    try {
      for (const r of (JSON.parse(text) as unknown[]) ?? []) {
        const o = r as Record<string, unknown>;
        if (typeof o?.term === "string") out.push({ term: o.term.trim(), meaning: String(o.meaning ?? "").trim(), source: f.name });
      }
    } catch {
      /* not valid json: skipped */
    }
    return out;
  }
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([^|\t,;]{3,60}?)\s*[|\t,;]\s*(\S.*)$/.exec(line);
    if (m) out.push({ term: m[1].replace(/^[-*#\s]+/, "").trim(), meaning: m[2].trim(), source: f.name });
  }
  return out;
}

/** An idiom is as hard as its hardest word; unknown words count as B2. */
function idiomLevel(term: string, words: Map<string, Level>): Level {
  let hardest = 0;
  for (const w of term.toLowerCase().match(/[a-z]+/g) ?? []) {
    const level = words.get(w) ?? words.get(w.replace(/(s|ed|ing)$/, ""));
    hardest = Math.max(hardest, LEVELS.indexOf(level ?? "B2"));
  }
  return LEVELS[hardest];
}

/** Idioms of every file in guide/idioms, graded with the guide word lists. */
export function guideIdioms(): Promise<GuideIdiom[]> {
  return once("idioms", async () => {
    const files = await guideFiles("idioms");
    const tables: ReturnType<typeof parseIdiomTable> = [];
    const quotes: string[] = [];
    for (const info of files) {
      const file = info.name;
      try {
        if (info.ext !== ".pdf") {
          tables.push(...parseSimpleIdioms(await guideText(info), info));
          continue;
        }
        tables.push(...parseIdiomTable(await guideText(info), file));
        // Raw order keeps sentences of multi-column books together.
        const raw = await guideText(info, "-raw");
        for (const m of raw.matchAll(/["“]([^"“”]{15,220})["”]/g)) {
          const quote = m[1].replace(/\s+/g, " ").trim();
          // A match that runs into a definition is not an example sentence.
          if (!/(If (a|an|you|someone|something)|This (expression|term))/.test(quote)) {
            quotes.push(quote);
          }
        }
      } catch {
        /* an unreadable file is skipped */
      }
    }
    let words = new Map<string, Level>();
    try {
      words = new Map((await guideWords()).map((w) => [w.word.toLowerCase(), w.level]));
    } catch {
      /* grading falls back to B2 */
    }
    const lowered = quotes.map((q) => q.toLowerCase());
    const seen = new Set<string>();
    return tables
      .filter((t) => {
        const k = t.term.toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .map((t) => {
        const term = t.term.toLowerCase();
        // Matches that open with the idiom itself are headings plus definitions.
        const at = lowered.findIndex(
          (q) => q.includes(term) && !/^((a|an|the) )?$/.test(q.slice(0, q.indexOf(term))),
        );
        return { ...t, example: at < 0 ? "" : quotes[at], level: idiomLevel(t.term, words) };
      })
      .sort(
        (a, b) =>
          LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.term.localeCompare(b.term),
      );
  });
}
