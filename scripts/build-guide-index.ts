/**
 * Reads the PDFs in guide/words once (needs pdftotext) and writes a static index
 * to src/data/guideIndex.json. The API then serves words from that file, so
 * production builds (Vercel has no guide/ folder and no pdftotext) still work.
 *
 * Run locally:  npm run guide:index   then commit src/data/guideIndex.json
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { guideWords } from "../src/lib/curriculumDb";

async function main() {
  const words = await guideWords();
  if (words.length === 0) {
    console.error("No words found. Is guide/words present and pdftotext installed? Index not changed.");
    process.exit(1);
  }
  const out = path.join(process.cwd(), "src", "data", "guideIndex.json");
  await writeFile(out, JSON.stringify(words));
  const byLevel = words.reduce<Record<string, number>>((n, w) => ({ ...n, [w.level]: (n[w.level] ?? 0) + 1 }), {});
  console.log(`Wrote ${words.length} words to ${out}`, byLevel);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
