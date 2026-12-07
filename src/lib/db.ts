import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const g = globalThis as unknown as { __prisma?: PrismaClient };

/** True when a Neon / PostgreSQL connection string is configured. */
export const dbConfigured = () => Boolean(process.env.DATABASE_URL);

/** Lazy singleton: nothing connects (or fails) until an API route really needs the database. */
export function db(): PrismaClient {
  if (!g.__prisma) {
    g.__prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
    });
  }
  return g.__prisma;
}
