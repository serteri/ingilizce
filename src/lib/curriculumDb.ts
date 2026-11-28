/**
 * Server-only reader for the local books in `guide/`. Only headwords, CEFR
 * levels and page numbers are extracted; book text is never copied out.
 */
import { execFile } from "node:child_process";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { LEVELS, type Level } from "@/data/levels";

const run = promisify(execFile);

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

const GUIDE = path.join(/* turbopackIgnore: true */ process.cwd(), "guide");

// pdftotext ships with Git for Windows and with poppler on macOS/Linux.
const PDFTOTEXT = [
  process.env.PDFTOTEXT_PATH,
  "pdftotext",
  "C:\\Program Files\\Git\\ucrt64\\bin\\pdftotext.exe",
  "C:\\Program Files\\Git\\mingw64\\bin\\pdftotext.exe",
].filter((x): x is string => Boolean(x));

async function pdfText(file: string, mode = "-layout"): Promise<string> {
  let failure: unknown;
  for (const bin of PDFTOTEXT) {
    try {
      const { stdout } = await run(bin, [mode, "-enc", "UTF-8", file, "-"], {
        maxBuffer: 64 * 1024 * 1024,
        timeout: 90_000,
      });
      return stdout;
    } catch (e) {
      failure = e;
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") break;
    }
  }
  throw failure;
}

export async function guideFiles(folder: Folder): Promise<string[]> {
  try {
    const names = await readdir(path.join(/* turbopackIgnore: true */ GUIDE, folder));
    return names.filter((n) => n.toLowerCase().endsWith(".pdf")).sort();
  } catch {
    return [];
  }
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

/** Word lists merged into one A1 → C1 ordered vocabulary. */
export function guideWords(): Promise<GuideWord[]> {
  return once("words", async () => {
    const files = await guideFiles("words");
    const parse = async (pattern: RegExp, parser: typeof parseOxford) => {
      const name = files.find((f) => pattern.test(f));
      if (!name) return [];
      return parser(await pdfText(path.join(/* turbopackIgnore: true */ GUIDE, "words", name)), name);
    };
    const all = [
      ...(await parse(/oxford/i, parseOxford)),
      // Academic words not already graded by Oxford count as advanced.
      ...(await parse(/academic/i, parseAcademic)),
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

function pagesOf(file: string): Promise<string[]> {
  return once(`pages:${file}`, async () => {
    const text = await pdfText(path.join(/* turbopackIgnore: true */ GUIDE, "grammar", file));
    return text.toLowerCase().split("\f");
  });
}

/** Pages of each local grammar book that discuss the topic most. */
export async function grammarReferences(keywords: string[]): Promise<GuideReference[]> {
  const files = await guideFiles("grammar");
  const found = await Promise.all(
    files.map(async (file) => {
      try {
        const pages = await pagesOf(file);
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
    for (const file of files) {
      try {
        const full = path.join(/* turbopackIgnore: true */ GUIDE, "idioms", file);
        tables.push(...parseIdiomTable(await pdfText(full), file));
        // Raw order keeps sentences of multi-column books together.
        const raw = await pdfText(full, "-raw");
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
