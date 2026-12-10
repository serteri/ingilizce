/**
 * Server-only reader for the source books. Flow: Vercel Blob (source) → seed / sync script →
 * Neon PostgreSQL → lessons and library. The app never reads Blob per request.
 *
 * Blob prefixes: gramer/ (and grammar/), words/, idioms/. Auth: BLOB_READ_WRITE_TOKEN, or
 * BLOB_STORE_ID + VERCEL_OIDC_TOKEN. With neither, the local guide/ folder is used.
 * Secrets are never logged or sent to clients.
 */
import { execFile } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

export type GuideFolder = "grammar" | "words" | "idioms";
export type GuideSourceKind = "VERCEL_BLOB" | "LOCAL_GUIDE" | "NONE";
export type GuideFileInfo = { folder: GuideFolder; name: string; ext: string; size: number; key: string };

const TEXT_EXT = new Set([".txt", ".md", ".json", ".csv"]);
const SUPPORTED = new Set([...TEXT_EXT, ".pdf"]);

const BLOB_PREFIXES: Record<GuideFolder, string[]> = {
  grammar: ["gramer/", "grammar/"],
  words: ["words/"],
  idioms: ["idioms/"],
};
const LOCAL_DIRS: Record<GuideFolder, string[]> = {
  grammar: ["gramer", "grammar"],
  words: ["words"],
  idioms: ["idioms"],
};

const GUIDE = path.join(/* turbopackIgnore: true */ process.cwd(), "guide");

/** Files that could not be read or are not supported; reported, never fatal. */
export const skipped: string[] = [];

export function blobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN));
}

/** Error text with any configured secret removed. */
function safe(e: unknown) {
  let m = e instanceof Error ? e.message : String(e);
  for (const v of [process.env.BLOB_READ_WRITE_TOKEN, process.env.VERCEL_OIDC_TOKEN]) if (v) m = m.split(v).join("***");
  return m.split("\n")[0];
}

const listing = new Map<string, Promise<GuideFileInfo[]>>();
let kind: GuideSourceKind | null = null;

async function listBlob(folder: GuideFolder): Promise<GuideFileInfo[]> {
  const { list } = await import("@vercel/blob");
  const out: GuideFileInfo[] = [];
  for (const prefix of BLOB_PREFIXES[folder]) {
    let cursor: string | undefined;
    do {
      const page = await list({ prefix, cursor, limit: 1000 });
      for (const b of page.blobs) {
        const name = b.pathname.slice(prefix.length);
        if (!name || name.endsWith("/")) continue;
        const ext = path.extname(name).toLowerCase();
        if (!SUPPORTED.has(ext)) {
          skipped.push(`${b.pathname} (unsupported type ${ext || "none"})`);
          continue;
        }
        out.push({ folder, name, ext, size: b.size, key: b.pathname });
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
  }
  return out;
}

async function listLocal(folder: GuideFolder): Promise<GuideFileInfo[]> {
  const out: GuideFileInfo[] = [];
  for (const dir of LOCAL_DIRS[folder]) {
    let names: string[] = [];
    try {
      names = await readdir(path.join(/* turbopackIgnore: true */ GUIDE, dir));
    } catch {
      continue;
    }
    for (const name of names) {
      const ext = path.extname(name).toLowerCase();
      if (!SUPPORTED.has(ext)) {
        skipped.push(`guide/${dir}/${name} (unsupported type ${ext || "none"})`);
        continue;
      }
      const full = path.join(/* turbopackIgnore: true */ GUIDE, dir, name);
      out.push({ folder, name, ext, size: (await stat(full)).size, key: full });
    }
  }
  return out;
}

/** VERCEL_BLOB when credentials exist (and Blob answers), else LOCAL_GUIDE, else NONE. */
export async function guideSourceKind(): Promise<GuideSourceKind> {
  if (kind) return kind;
  if (blobConfigured()) {
    try {
      const { list } = await import("@vercel/blob");
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 20_000);
      try {
        await list({ limit: 1, abortSignal: ctl.signal });
      } finally {
        clearTimeout(timer);
      }
      return (kind = "VERCEL_BLOB");
    } catch (e) {
      skipped.push(`Vercel Blob could not be reached (${safe(e)}); using the local guide/ folder`);
    }
  }
  try {
    await readdir(/* turbopackIgnore: true */ GUIDE);
    return (kind = "LOCAL_GUIDE");
  } catch {
    return (kind = "NONE");
  }
}

/** Supported files of a folder (grammar also scans gramer/). Sorted by name. */
export function listGuideFiles(folder: GuideFolder): Promise<GuideFileInfo[]> {
  let hit = listing.get(folder);
  if (!hit) {
    hit = (async () => {
      const k = await guideSourceKind();
      if (k === "NONE") return [];
      try {
        const files = k === "VERCEL_BLOB" ? await listBlob(folder) : await listLocal(folder);
        return files.sort((a, b) => a.name.localeCompare(b.name));
      } catch (e) {
        skipped.push(`${folder}: listing failed (${safe(e)})`);
        return [];
      }
    })();
    listing.set(folder, hit);
  }
  return hit;
}

async function readBytes(f: GuideFileInfo): Promise<Buffer> {
  if ((await guideSourceKind()) === "LOCAL_GUIDE") return readFile(f.key);
  const { get } = await import("@vercel/blob");
  // The store may be private or public; try private first.
  for (const access of ["private", "public"] as const) {
    try {
      const res = await get(f.key, { access });
      if (res && res.statusCode === 200) return Buffer.from(await new Response(res.stream).arrayBuffer());
    } catch {
      /* try the other access level */
    }
  }
  throw new Error(`could not download ${f.key}`);
}

const PDFTOTEXT = [process.env.PDFTOTEXT_PATH, "pdftotext", "C:\\Program Files\\Git\\ucrt64\\bin\\pdftotext.exe", "C:\\Program Files\\Git\\mingw64\\bin\\pdftotext.exe"].filter(
  (x): x is string => Boolean(x),
);

/** pdftotext when installed (best layout), otherwise the pure-JS unpdf reader. */
async function pdfToText(bytes: Buffer, mode: string): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "guide-"));
  const file = path.join(dir, "in.pdf");
  try {
    await writeFile(file, bytes);
    for (const bin of PDFTOTEXT) {
      try {
        const { stdout } = await run(bin, [mode, "-enc", "UTF-8", file, "-"], { maxBuffer: 128 * 1024 * 1024, timeout: 120_000 });
        return stdout;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") break;
      }
    }
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(bytes));
    const { text } = await extractText(pdf, { mergePages: false });
    return (text as string[]).join("\f");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const cache = new Map<string, Promise<string>>();

/**
 * Text of one file. `.txt/.md/.json/.csv` are read as text, PDFs are converted. An unreadable
 * file is logged in `skipped` and yields "" so a bad file never stops a sync.
 */
export function guideText(f: GuideFileInfo, mode: "-layout" | "-raw" = "-layout"): Promise<string> {
  const id = `${f.key}|${mode}`;
  let hit = cache.get(id);
  if (!hit) {
    hit = (async () => {
      try {
        const bytes = await readBytes(f);
        return f.ext === ".pdf" ? await pdfToText(bytes, mode) : bytes.toString("utf8");
      } catch (e) {
        skipped.push(`${f.folder}/${f.name}: ${safe(e)}`);
        return "";
      }
    })();
    cache.set(id, hit);
  }
  return hit;
}
