/**
 * Vercel Blob (gramer/, words/, idioms/) → Neon. Run: npm run db:sync-blob
 * Needs DATABASE_URL and either BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID + VERCEL_OIDC_TOKEN
 * (e.g. from `vercel env pull .env.local`); falls back to the local guide/ folder.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { printReport, syncGuides } from "../prisma/guideSync";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    /* file missing: fine */
  }
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Point it at the Neon database first.");
  process.exit(1);
}
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

syncGuides(prisma)
  .then((r) => {
    printReport(r);
    if (r.source === "NONE") process.exitCode = 1;
  })
  .catch((e) => {
    console.error(`sync failed: ${(e as Error).message.split("\n")[0]}`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
