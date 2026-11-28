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

const GUIDE = path.join(/* turbopackIgnore: true */ process.cwd(), "guide");

// pdftotext ships with Git for Windows and with poppler on macOS/Linux.
const PDFTOTEXT = [
  process.env.PDFTOTEXT_PATH,
  "pdftotext",
  "C:\\Program Files\\Git\\ucrt64\\bin\\pdftotext.exe",
  "C:\\Program Files\\Git\\mingw64\\bin\\pdftotext.exe",
].filter((x): x is string => Boolean(x));

async function pdfText(file: string): Promise<string> {
  let failure: unknown;
  for (const bin of PDFTOTEXT) {
    try {
      const { stdout } = await run(bin, ["-layout", "-enc", "UTF-8", file, "-"], {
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

export async function guideFiles(folder: "grammar" | "words"): Promise<string[]> {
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
