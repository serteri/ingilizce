import { defineConfig } from "prisma/config";

// Prisma 7 does not read .env files itself. Load the same files Next.js uses
// (.env.local wins over .env). Values already in the environment are kept.
for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    /* file missing: fine */
  }
}

// DATABASE_URL may be missing during `prisma generate` (e.g. on CI), so fall back to "".
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
