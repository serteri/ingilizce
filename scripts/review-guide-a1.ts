/**
 * Lists the active A1 guide words so odd or childish ones can be spotted.
 * Run: npm run db:review  -> writes guide-a1-review.txt
 * Put unwanted words (one per line) into guide-a1-hide.txt and run it again to hide them.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

for (const f of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(f);
  } catch {
    /* missing */
  }
}
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  if (existsSync("guide-a1-hide.txt")) {
    const terms = readFileSync("guide-a1-hide.txt", "utf8").split(/\r?\n/).map((x) => x.trim().toLowerCase()).filter(Boolean);
    const r = await prisma.vocabItem.updateMany({ where: { source: "guide", level: "A1", term: { in: terms } }, data: { isActive: false } });
    console.log(`hidden ${r.count} word(s) from guide-a1-hide.txt`);
  }
  const rows = await prisma.vocabItem.findMany({ where: { source: "guide", level: "A1", isActive: true }, orderBy: [{ category: "asc" }, { term: "asc" }], select: { term: true, category: true } });
  const by = new Map<string, string[]>();
  for (const r of rows) by.set(r.category, [...(by.get(r.category) ?? []), r.term]);
  const out = [...by].map(([c, t]) => `## ${c} (${t.length})\n${t.join(", ")}`).join("\n\n");
  writeFileSync("guide-a1-review.txt", out + "\n");
  console.log(`wrote guide-a1-review.txt with ${rows.length} active A1 guide words`);
}
main().finally(() => prisma.$disconnect());
