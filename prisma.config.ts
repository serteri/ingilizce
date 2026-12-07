import { defineConfig } from "prisma/config";

// DATABASE_URL may be missing during `prisma generate` (e.g. on CI), so fall back to "".
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
